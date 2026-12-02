'use client';

import { GameMode, Difficulty, SessionDuration } from '@/lib/focus/types';
import { Atom, Brain, Calculator, Check, Grid3x3, Play, Sparkles } from 'lucide-react';

interface ModeSelectorProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  duration: SessionDuration;
  onSelectDuration: (dur: SessionDuration) => void;
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStart: () => void;
}

const MODES: { id: GameMode; title: string; desc: string; icon: typeof Atom }[] = [
  { id: 'math', title: 'Quick Maths', desc: 'Mental arithmetic against the clock', icon: Calculator },
  { id: 'pattern', title: 'Pattern Lab', desc: 'Spot the rule in number sequences', icon: Sparkles },
  { id: 'memory', title: 'Memory Grid', desc: 'Remember where the tiles lit up', icon: Grid3x3 },
  { id: 'science', title: 'Science Sprint', desc: 'NCERT Physics, Chemistry & Biology facts', icon: Atom },
  { id: 'logic', title: 'Logic Puzzles', desc: 'Short deductive reasoning problems', icon: Brain },
];

function Pills<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
}) {
  return (
    <fieldset className="flex items-center gap-3">
      <legend className="sr-only">{label}</legend>
      <span className="text-[14px] text-muted" aria-hidden="true">
        {label}
      </span>
      <div className="flex gap-1 rounded-full border border-line bg-bg-subtle p-1">
        {options.map((o) => (
          <button
            key={String(o)}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`h-8 px-3.5 rounded-full text-[14px] transition-colors ${
              value === o ? 'bg-surface text-ink shadow-card font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function ModeSelector({
  selectedMode,
  onSelectMode,
  duration,
  onSelectDuration,
  difficulty,
  onSelectDifficulty,
  onStart,
}: ModeSelectorProps) {
  return (
    <div className="w-full max-w-[900px] mx-auto flex flex-col gap-6">
      <fieldset>
        <legend className="sr-only">Choose a warm-up</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODES.map(({ id, title, desc, icon: Icon }) => {
            const selected = selectedMode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectMode(id)}
                className={`relative text-left rounded-3xl border p-5 transition-all ${
                  selected
                    ? 'border-ink bg-surface shadow-card'
                    : 'border-line bg-surface hover:border-line-strong'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-10 h-10 rounded-2xl inline-flex items-center justify-center ${
                      selected ? 'bg-saffron text-white' : 'bg-saffron-soft text-saffron-ink'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  {selected && (
                    <span className="w-6 h-6 rounded-full bg-btn text-btn-ink inline-flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <h3 className="mt-5 text-[17px] font-medium text-ink">{title}</h3>
                <p className="mt-1 text-[14px] leading-snug text-muted">{desc}</p>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 sm:gap-8 rounded-3xl border border-line bg-surface p-4">
        <Pills
          label="Duration"
          options={[30, 60, 90] as SessionDuration[]}
          value={duration}
          onChange={onSelectDuration}
          format={(d) => `${d}s`}
        />
        <Pills
          label="Difficulty"
          options={['easy', 'medium', 'hard'] as Difficulty[]}
          value={difficulty}
          onChange={onSelectDifficulty}
          format={(d) => d.charAt(0).toUpperCase() + d.slice(1)}
        />
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-2.5 h-13 px-8 py-3.5 rounded-full bg-btn text-btn-ink text-[16px] font-medium hover:bg-btn-hover shadow-float transition-colors"
        >
          <Play className="w-4 h-4 fill-current" />
          Start {duration}-second session
        </button>
      </div>
    </div>
  );
}
