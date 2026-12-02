'use client';

import { Atom, BookOpen, Calculator, Code2, FlaskConical, Leaf, Layers } from 'lucide-react';
import type { AnswerLevel, AnswerStyle, LearningMode, SubjectType } from '@/lib/types';

export interface ChatPrefs {
  subject: SubjectType | null;
  mode: LearningMode;
  level: AnswerLevel;
  style: AnswerStyle;
  lang: string;
}

export const SUBJECTS: { id: SubjectType | null; label: string; icon: typeof Atom }[] = [
  { id: null, label: 'All subjects', icon: Layers },
  { id: 'math', label: 'Mathematics', icon: Calculator },
  { id: 'physics', label: 'Physics', icon: Atom },
  { id: 'chemistry', label: 'Chemistry', icon: FlaskConical },
  { id: 'biology', label: 'Biology', icon: Leaf },
  { id: 'cs', label: 'Computer Science', icon: Code2 },
];

const MODES: { id: LearningMode; label: string; hint: string }[] = [
  { id: 'learn', label: 'Learn', hint: 'Full explanation' },
  { id: 'practice', label: 'Practice', hint: 'Questions to try' },
  { id: 'revise', label: 'Revise', hint: 'Quick key points' },
];

const LEVELS: { id: AnswerLevel; label: string }[] = [
  { id: 'school', label: 'School' },
  { id: 'jee', label: 'JEE / NEET' },
  { id: 'advanced', label: 'Advanced' },
];

const STYLES: { id: AnswerStyle; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'detailed', label: 'Detailed' },
  { id: 'exam', label: 'Exam-ready' },
];

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted mb-2.5">{label}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-bg-subtle p-1">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={`rounded-xl px-1 py-2 text-[12.5px] whitespace-nowrap transition-colors ${
              value === o.id ? 'bg-surface text-ink shadow-card font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function ChatSettings({
  prefs,
  onChange,
}: {
  prefs: ChatPrefs;
  onChange: (patch: Partial<ChatPrefs>) => void;
}) {
  return (
    <div className="flex flex-col gap-7">
      <fieldset>
        <legend className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted mb-2.5">Subject</legend>
        <div className="flex flex-col gap-0.5">
          {SUBJECTS.map(({ id, label, icon: Icon }) => {
            const active = prefs.subject === id;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ subject: id })}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-left transition-colors ${
                  active ? 'bg-saffron-soft text-saffron-ink font-medium' : 'text-ink-2 hover:bg-bg-subtle hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted mb-2.5">Mode</legend>
        <div className="flex flex-col gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={prefs.mode === m.id}
              onClick={() => onChange({ mode: m.id })}
              className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                prefs.mode === m.id ? 'border-ink bg-surface' : 'border-line hover:border-line-strong'
              }`}
            >
              <span className="text-[15px] text-ink">{m.label}</span>
              <span className="text-[12px] text-muted">{m.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <Segmented label="Level" options={LEVELS} value={prefs.level} onChange={(level) => onChange({ level })} />
      <Segmented label="Answer style" options={STYLES} value={prefs.style} onChange={(style) => onChange({ style })} />

      <p className="flex gap-2 text-[13px] leading-relaxed text-muted">
        <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
        Answers follow the NCERT syllabus for Classes 6–12.
      </p>
    </div>
  );
}
