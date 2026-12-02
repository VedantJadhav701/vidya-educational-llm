import { NextRequest, NextResponse } from 'next/server';
import { sendMessage } from '@/lib/vidya';
import { consumeRequest, estimateTokens, recordTokens } from '@/lib/token-limit';
import { ChatMessage } from '@/lib/types';

const MAX_MESSAGE_CHARS = 4000;
const MAX_HISTORY_CHARS_PER_MESSAGE = 6000;

type ErrorCode = 'bad_request' | 'too_long' | 'rate_limited' | 'quota' | 'waking' | 'unavailable';

const ERRORS: Record<ErrorCode, { status: number; message: string }> = {
  bad_request: { status: 400, message: 'That request could not be read. Please try again.' },
  too_long: { status: 413, message: 'This conversation is too long for Vidya. Start a new chat to continue.' },
  rate_limited: {
    status: 429,
    message: 'You have reached the hourly question limit for this free demo. Please try again in an hour.',
  },
  quota: {
    status: 429,
    message: "Vidya's free GPU time for today is used up. Please try again later.",
  },
  waking: {
    status: 503,
    message: 'Vidya is waking up after a rest. This takes up to a minute. Please try again shortly.',
  },
  unavailable: { status: 503, message: 'Vidya is temporarily unavailable. Please try again in a moment.' },
};

function fail(code: ErrorCode, headers?: Record<string, string>) {
  const { status, message } = ERRORS[code];
  return NextResponse.json({ error: message, code }, { status, headers });
}

/** Identify the client for rate limiting. On Vercel, x-forwarded-for is set by the platform. */
function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || request.headers.get('x-real-ip') || '';
  if (ip) return `ip:${ip}`;
  return `sid:${request.cookies.get('vidya_session_id')?.value || 'anonymous'}`;
}

/** Keep only well-formed user/assistant turns; the client cannot inject system prompts. */
function sanitizeHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .map((m) => ({
      id: String(m.id ?? ''),
      role: m.role,
      content: m.content.slice(0, MAX_HISTORY_CHARS_PER_MESSAGE),
      timestamp: Number(m.timestamp) || 0,
    }));
}

export async function POST(request: NextRequest) {
  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail('bad_request');
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return fail('bad_request');
  if (message.length > MAX_MESSAGE_CHARS) return fail('too_long');

  const maxHistoryMessages = Number(process.env.MAX_HISTORY_MESSAGES) || 20;
  const history = sanitizeHistory(body.history).slice(-maxHistoryMessages);

  const inputTokens = estimateTokens(`${message}\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}`);
  const maxInputTokens = Number(process.env.VIDYA_MAX_INPUT_TOKENS) || 4096;
  if (inputTokens > maxInputTokens) return fail('too_long');

  const key = clientKey(request);
  const limit = await consumeRequest(key, inputTokens);
  if (!limit.allowed) {
    return fail('rate_limited', { 'Retry-After': String(limit.retryAfterSeconds ?? 3600) });
  }

  try {
    const answer = await sendMessage(message, history);
    const outputTokens = estimateTokens(answer);
    await recordTokens(key, inputTokens + outputTokens);

    const response = NextResponse.json({
      answer,
      usage: { inputTokens, outputTokens, totalTokens: inputTokens + outputTokens },
    });

    if (!request.cookies.get('vidya_session_id')) {
      response.cookies.set('vidya_session_id', crypto.randomUUID(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return response;
  } catch (error: unknown) {
    // Full details stay in server logs; the student only sees a friendly message.
    const detail = (error as Error)?.message || String(error);
    console.error('Chat backend error:', detail);

    const lower = detail.toLowerCase();
    if (lower.includes('quota') || lower.includes('exceeded') || lower.includes('429')) return fail('quota');
    if (/sleeping|waking|starting|building|paused|503/.test(lower)) return fail('waking');
    return fail('unavailable');
  }
}
