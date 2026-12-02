import { NextRequest, NextResponse } from 'next/server';
import { sendMessage } from '@/lib/vidya';
import { consumeRequest, estimateTokens, recordTokens } from '@/lib/token-limit';
import { LANGUAGES } from '@/lib/languages';

const MAX_CHARS = 6000;

function clientKey(request: NextRequest): string {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || '';
  return ip ? `ip:${ip}` : `sid:${request.cookies.get('vidya_session_id')?.value || 'anonymous'}`;
}

/** Fallback translation into English using the Vidya model, for browsers without on-device translation. */
export async function POST(request: NextRequest) {
  let body: { text?: unknown; language?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'That request could not be read.' }, { status: 400 });
  }

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const language = LANGUAGES.find((l) => l.name === body.language && l.name !== 'English')?.name;
  if (!text || !language) return NextResponse.json({ error: 'Nothing to translate.' }, { status: 400 });
  if (text.length > MAX_CHARS) {
    return NextResponse.json({ error: 'This answer is too long to translate in one go.' }, { status: 413 });
  }

  const key = clientKey(request);
  const inputTokens = estimateTokens(text, true);
  const limit = await consumeRequest(key, inputTokens);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'You have reached the hourly limit for this free demo. Please try again in an hour.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds ?? 3600) } }
    );
  }

  const prompt =
    `Translate the following ${language} text into clear, simple English. ` +
    'This is a translation task, not a new lesson: do not add, remove or explain anything. ' +
    'Keep the same headings, lists and tables, and copy everything between $ signs exactly as it is. ' +
    'Reply with the English translation only.\n\n' +
    text;

  try {
    const translation = await sendMessage(prompt, []);
    await recordTokens(key, inputTokens + estimateTokens(translation));
    return NextResponse.json({ translation });
  } catch (error) {
    console.error('Translate backend error:', (error as Error)?.message || error);
    return NextResponse.json({ error: 'Translation is unavailable right now. Please try again.' }, { status: 503 });
  }
}
