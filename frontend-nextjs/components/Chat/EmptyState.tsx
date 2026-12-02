'use client';

import { ArrowUpRight } from 'lucide-react';
import { KolamMotif } from '@/components/brand/Brand';
import type { SubjectType } from '@/lib/types';

const STARTERS: { subject: SubjectType; tag: string; text: string; lang?: string }[] = [
  { subject: 'physics', tag: 'Physics · English', text: "Explain Newton's three laws of motion with everyday examples" },
  { subject: 'biology', tag: 'Biology · हिन्दी', text: 'प्रकाश संश्लेषण क्या है? सरल भाषा में समझाइए।', lang: 'hi' },
  { subject: 'math', tag: 'Maths · English', text: 'Solve x² + 5x + 6 = 0 step by step' },
  { subject: 'chemistry', tag: 'Chemistry · தமிழ்', text: 'அமிலங்கள் மற்றும் காரங்கள் என்றால் என்ன?', lang: 'ta' },
];

export default function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 text-center">
      <KolamMotif className="w-36 h-7 animate-rise" />
      <h1 className="mt-6 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-ink animate-rise [animation-delay:60ms]">
        What shall we learn today?
      </h1>
      <p className="mt-3 text-[16px] text-ink-2 max-w-[520px] animate-rise [animation-delay:120ms]">
        Ask any NCERT Maths or Science question in English or any of 10 Indian languages.
      </p>

      <ul className="mt-10 grid w-full max-w-[720px] gap-3 sm:grid-cols-2 text-left">
        {STARTERS.map((s, i) => (
          <li key={s.text} className="animate-rise" style={{ animationDelay: `${180 + i * 50}ms` }}>
            <button
              type="button"
              onClick={() => onPick(s.text)}
              className="group h-full w-full rounded-2xl border border-line bg-surface p-4 text-left hover:border-line-strong hover:shadow-card transition-all"
            >
              <span className="flex items-center justify-between text-[12px] text-muted">
                {s.tag}
                <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
              <span lang={s.lang} className="mt-2 block text-[15px] leading-snug text-ink">
                {s.text}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
