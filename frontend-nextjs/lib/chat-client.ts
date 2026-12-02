// Browser-side client for /api/chat. Keeps the Gradio SDK and secrets on the server.
import type { ChatMessage } from './types';

export class ChatError extends Error {
  constructor(
    message: string,
    public code: string = 'unavailable',
    public retryable: boolean = true
  ) {
    super(message);
  }
}

const HF_SPACE_URL =
  process.env.NEXT_PUBLIC_HF_SPACE_URL || 'https://vedantjadhav701-vidya-1-7b.hf.space';

/**
 * Nudges the Hugging Face Space awake as soon as the playground opens, so the
 * student's first question does not pay the whole cold-start delay.
 */
export function warmUpBackend() {
  try {
    fetch(HF_SPACE_URL, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  } catch {
    // Best effort only.
  }
}

export async function askVidya(message: string, history: ChatMessage[], signal?: AbortSignal): Promise<string> {
  let res: Response;
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history
          .filter((m) => m.role === 'user' || m.role === 'assistant')
          .map(({ id, role, content, timestamp }) => ({ id, role, content, timestamp })),
      }),
      signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ChatError('You seem to be offline. Check your connection and try again.', 'offline');
  }

  // Platform errors (e.g. a gateway timeout) may not be JSON, so parse defensively.
  const data = (await res.json().catch(() => null)) as { answer?: string; error?: string; code?: string } | null;

  if (!res.ok || !data?.answer) {
    const code = data?.code || (res.status === 504 ? 'timeout' : 'unavailable');
    const message =
      data?.error ||
      (res.status === 504
        ? 'Vidya took too long to answer. It may still be waking up. Please try again.'
        : 'Vidya is temporarily unavailable. Please try again in a moment.');
    throw new ChatError(message, code, code !== 'rate_limited' && code !== 'too_long' && code !== 'bad_request');
  }

  return data.answer;
}
