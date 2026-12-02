'use client';

import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/brand/Brand';

/** Shown while waiting for an answer. Explains cold starts honestly once the wait gets long. */
export default function PreparingAnswerIndicator({ startedAt }: { startedAt: number }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(t);
  }, [startedAt]);

  const note =
    elapsed >= 15
      ? 'Vidya runs on shared free GPUs and may be waking up. The first answer can take up to a minute.'
      : elapsed >= 6
        ? 'Working through the steps…'
        : null;

  return (
    <div className="flex gap-3 animate-rise" role="status" aria-live="polite">
      <LogoMark className="w-8 h-8 shrink-0" />
      <div className="pt-1">
        <div className="flex items-center gap-2 text-[15px] text-ink-2">
          <span>Vidya is thinking</span>
          <span className="inline-flex gap-1" aria-hidden="true">
            <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-saffron" />
            <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-saffron [animation-delay:150ms]" />
            <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-saffron [animation-delay:300ms]" />
          </span>
          {elapsed >= 3 && <span className="text-[13px] text-muted tabular-nums">{elapsed}s</span>}
        </div>
        {note && <p className="mt-1.5 text-[13px] text-muted max-w-[460px]">{note}</p>}
      </div>
    </div>
  );
}
