'use client';

import Link from 'next/link';
import { Pause, Trophy } from 'lucide-react';
import { Logo } from '@/components/brand/Brand';
import ThemeToggle from '@/components/site/ThemeToggle';
import { UserFocusStats } from '@/lib/focus/types';

interface FocusHeaderProps {
  stats: UserFocusStats;
  isPlaying?: boolean;
  onExitPlay?: () => void;
}

export default function FocusHeader({ stats, isPlaying, onExitPlay }: FocusHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1200px] h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Logo />
          {!isPlaying && (
            <nav aria-label="Main" className="hidden md:flex items-center gap-1 text-[14px]">
              <Link href="/playground" className="px-3 py-1.5 rounded-full text-ink-2 hover:text-ink">
                Playground
              </Link>
              <span aria-current="page" className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink">
                Focus Lab
              </span>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-3 h-9 px-3.5 rounded-full border border-line bg-surface text-[13px] text-ink-2">
            <Trophy className="w-3.5 h-3.5 text-saffron" />
            <span>
              Today <strong className="font-medium text-ink tabular-nums">{stats.todayFocusScore}</strong>
            </span>
            <span className="w-px h-4 bg-line" aria-hidden="true" />
            <span>
              Best <strong className="font-medium text-ink tabular-nums">{stats.bestScore}</strong>
            </span>
          </div>
          {isPlaying ? (
            <button
              type="button"
              onClick={onExitPlay}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-btn text-btn-ink text-[14px] hover:bg-btn-hover"
            >
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
          ) : (
            <ThemeToggle />
          )}
        </div>
      </div>
    </header>
  );
}
