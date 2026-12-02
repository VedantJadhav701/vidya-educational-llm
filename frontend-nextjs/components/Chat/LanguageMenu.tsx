'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';

export const AUTO = 'Auto';

interface Props {
  value: string;
  onChange: (name: string) => void;
}

/** Click-to-open language picker that works with touch and keyboard. */
export default function LanguageMenu({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const options = [{ name: AUTO, native: 'Auto-detect', script: 'Matches your question' }, ...LANGUAGES];
  const current = options.find((o) => o.name === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      setOpen(false);
      rootRef.current?.querySelector('button')?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[Math.min(i + 1, items.length - 1)]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[Math.max(i - 1, 0)]?.focus();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Answer language: ${current.name === AUTO ? 'auto-detect' : current.name}`}
        className="inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-full border border-line bg-surface text-[14px] text-ink hover:border-line-strong transition-colors"
      >
        <Languages className="w-4 h-4 text-saffron" />
        <span className="max-w-[110px] truncate">{current.name === AUTO ? 'Auto' : current.native}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-label="Answer language"
          onKeyDown={onListKey}
          className="absolute right-0 top-full mt-2 z-50 w-64 max-h-[min(420px,70vh)] overflow-y-auto scroll-thin rounded-2xl border border-line bg-surface p-1.5 shadow-float"
        >
          {options.map((o) => {
            const selected = o.name === current.name;
            return (
              <li
                key={o.name}
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={() => {
                  onChange(o.name);
                  setOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onChange(o.name);
                    setOpen(false);
                  }
                }}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 cursor-pointer outline-none focus:bg-bg-subtle hover:bg-bg-subtle ${
                  selected ? 'bg-saffron-soft' : ''
                }`}
              >
                <span className="flex flex-col">
                  <span className="text-[15px] text-ink">{o.native}</span>
                  <span className="text-[12px] text-muted">
                    {o.name === AUTO ? o.script : `${o.name} · ${o.script}`}
                  </span>
                </span>
                {selected && <Check className="w-4 h-4 text-saffron-ink" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
