'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Flame, RotateCcw, Target, Zap } from 'lucide-react';
import { SessionResultData } from '@/lib/focus/types';
import { KolamMotif } from '@/components/brand/Brand';

interface SessionResultProps {
  result: SessionResultData;
  onPlayAgain: () => void;
}

export default function SessionResult({ result, onPlayAgain }: SessionResultProps) {
  const stats = [
    { icon: Target, label: 'Accuracy', value: `${result.accuracy}%` },
    { icon: Zap, label: 'Correct', value: `${result.correctAnswers} / ${result.questionsSolved}` },
    { icon: Clock, label: 'Avg. time', value: `${result.avgResponseTimeSec}s` },
    { icon: Flame, label: 'Best streak', value: String(result.bestStreak) },
  ];

  const message =
    result.accuracy >= 90
      ? 'Sharp and steady. You are ready to study.'
      : result.accuracy >= 60
        ? 'Good warm-up. Your focus is switched on.'
        : 'A fresh start. Try again at an easier level.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[560px] mx-auto rounded-[32px] border border-line bg-surface p-7 sm:p-10 shadow-float text-center"
    >
      <KolamMotif className="mx-auto w-32 h-7" />
      <p className="mt-5 text-[13px] font-medium uppercase tracking-[0.14em] text-muted">Session complete</p>
      <p className="mt-3 font-display text-[88px] leading-none tracking-[-0.03em] text-ink tabular-nums">{result.score}</p>
      <p className="mt-1 text-[15px] text-muted">focus score</p>
      <p className="mt-5 text-[17px] text-ink-2">{message}</p>

      <dl className="mt-8 grid grid-cols-2 gap-3 text-left">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-line bg-bg p-4">
            <dt className="flex items-center gap-1.5 text-[13px] text-muted">
              <Icon className="w-3.5 h-3.5 text-saffron" /> {label}
            </dt>
            <dd className="mt-1 text-[20px] font-medium text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <Link
          href="/playground"
          className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-btn text-btn-ink text-[15px] font-medium hover:bg-btn-hover"
        >
          Back to studying <ArrowRight className="w-4 h-4" />
        </Link>
        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-line-strong text-[15px] hover:border-ink-2"
        >
          <RotateCcw className="w-4 h-4" /> Play again
        </button>
      </div>
    </motion.div>
  );
}
