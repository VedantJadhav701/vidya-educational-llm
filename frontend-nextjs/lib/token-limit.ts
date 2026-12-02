// Token estimation and per-client rate limiting for /api/chat.

/** Rough token estimate for Qwen-style BPE. Indic scripts split into many more tokens per word. */
export function estimateTokens(text: string, isIndic: boolean = false): number {
  const cleanText = text?.trim();
  if (!cleanText) return 0;

  if (isIndic || /[ऀ-෿]/.test(cleanText)) {
    const nonAsciiCount = (cleanText.match(/[^\x00-\x7F]/g) || []).length;
    const asciiWordCount = cleanText.replace(/[^\x00-\x7F]/g, '').split(/\s+/).filter(Boolean).length;
    return Math.ceil(asciiWordCount * 1.3 + nonAsciiCount * 1.5);
  }

  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  return Math.max(Math.ceil(wordCount * 1.35), Math.ceil(cleanText.length / 3.8));
}

// Limits sized for the ZeroGPU free tier: a handful of answers per client per hour.
const WINDOW_SECONDS = 60 * 60;
const MAX_REQUESTS = Number(process.env.VIDYA_MAX_REQUESTS_PER_WINDOW) || 8;
const MAX_TOKENS = Number(process.env.VIDYA_MAX_TOTAL_TOKENS_PER_WINDOW) || 6000;

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

interface Store {
  /** Adds `by` to a counter that expires WINDOW_SECONDS after its first write; returns the new value. */
  incr(key: string, by: number): Promise<number>;
  get(key: string): Promise<number>;
}

/**
 * Shared store via Upstash Redis REST, used when UPSTASH_REDIS_REST_URL/TOKEN are set.
 * Serverless instances do not share memory, so this is the only store that
 * enforces limits reliably in production.
 */
function upstashStore(url: string, token: string): Store {
  const call = async (commands: (string | number)[][]) => {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Upstash ${res.status}`);
    return (await res.json()) as { result: unknown }[];
  };
  return {
    async incr(key, by) {
      const [r] = await call([
        ['INCRBY', key, by],
        ['EXPIRE', key, WINDOW_SECONDS, 'NX'],
      ]);
      return Number(r.result) || 0;
    },
    async get(key) {
      const [r] = await call([['GET', key]]);
      return Number(r.result) || 0;
    },
  };
}

/** Per-instance fallback for local development and single-server hosting. */
function memoryStore(): Store {
  const counters = new Map<string, { value: number; expiresAt: number }>();
  const live = (key: string) => {
    const c = counters.get(key);
    if (c && c.expiresAt > Date.now()) return c;
    counters.delete(key);
    return undefined;
  };
  return {
    async incr(key, by) {
      const c = live(key) ?? { value: 0, expiresAt: Date.now() + WINDOW_SECONDS * 1000 };
      c.value += by;
      counters.set(key, c);
      return c.value;
    },
    async get(key) {
      return live(key)?.value ?? 0;
    },
  };
}

const store: Store =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? upstashStore(process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN)
    : memoryStore();

/**
 * Counts this request against the client's hourly budget and says whether it may proceed.
 * Every attempt counts, so dropping cookies or retrying in a loop does not reset anything.
 */
export async function consumeRequest(clientKey: string, inputTokens: number): Promise<RateLimitResult> {
  try {
    const [requests, tokens] = await Promise.all([
      store.incr(`vidya:req:${clientKey}`, 1),
      store.get(`vidya:tok:${clientKey}`),
    ]);
    if (requests > MAX_REQUESTS || tokens + inputTokens > MAX_TOKENS) {
      return { allowed: false, retryAfterSeconds: WINDOW_SECONDS };
    }
    return { allowed: true };
  } catch (err) {
    // If the limiter itself is down, serve the student rather than fail closed.
    console.error('Rate limiter unavailable:', err);
    return { allowed: true };
  }
}

export async function recordTokens(clientKey: string, tokens: number): Promise<void> {
  try {
    await store.incr(`vidya:tok:${clientKey}`, tokens);
  } catch (err) {
    console.error('Rate limiter unavailable:', err);
  }
}
