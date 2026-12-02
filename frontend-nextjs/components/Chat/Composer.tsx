'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, ImageIcon, LineChart, Plus, Square } from 'lucide-react';

export interface ComposerHandle {
  focus: () => void;
}

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  busy: boolean;
  placeholder: string;
}

const MAX_CHARS = 4000;

const Composer = forwardRef<ComposerHandle, Props>(function Composer(
  { value, onChange, onSubmit, onStop, busy, placeholder },
  ref
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({ focus: () => textareaRef.current?.focus() }));

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  useEffect(() => {
    if (!toolsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!toolsRef.current?.contains(e.target as Node)) setToolsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setToolsOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [toolsOpen]);

  const insert = (text: string) => {
    onChange(value ? `${value.trimEnd()} ${text}` : text);
    setToolsOpen(false);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const canSend = value.trim().length > 0 && !busy && value.length <= MAX_CHARS;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSubmit();
      }}
      className="rounded-[26px] border border-line-strong bg-surface shadow-float focus-within:border-ink-2 transition-colors"
    >
      <label htmlFor="vidya-composer" className="sr-only">
        Ask Vidya a question
      </label>
      <textarea
        id="vidya-composer"
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (canSend) onSubmit();
          }
        }}
        placeholder={placeholder}
        rows={1}
        maxLength={MAX_CHARS + 200}
        className="block w-full resize-none bg-transparent px-5 pt-4 pb-2 text-[16px] leading-relaxed text-ink placeholder:text-muted outline-none min-h-[56px] max-h-[220px] scroll-thin"
      />

      <div className="flex items-center justify-between gap-2 px-3 pb-3">
        <div ref={toolsRef} className="relative">
          <button
            type="button"
            onClick={() => setToolsOpen((v) => !v)}
            aria-label="Add a graph or diagram request"
            aria-expanded={toolsOpen}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-line text-ink-2 hover:text-ink hover:border-line-strong transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          {toolsOpen && (
            <div className="absolute left-0 bottom-full mb-2 z-50 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-float">
              <button
                type="button"
                onClick={() => insert('Plot the graph of y = ')}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-bg-subtle"
              >
                <LineChart className="w-4 h-4 text-saffron" />
                <span>
                  <span className="block text-[14px] text-ink">Plot a graph</span>
                  <span className="block text-[12px] text-muted">e.g. y = x^2 - 4</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => insert('Show an image of ')}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-bg-subtle"
              >
                <ImageIcon className="w-4 h-4 text-indigo" />
                <span>
                  <span className="block text-[14px] text-ink">Show a diagram</span>
                  <span className="block text-[12px] text-muted">e.g. human heart</span>
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {value.length > MAX_CHARS * 0.8 && (
            <span className={`text-[12px] tabular-nums ${value.length > MAX_CHARS ? 'text-danger' : 'text-muted'}`}>
              {value.length}/{MAX_CHARS}
            </span>
          )}
          {busy && onStop ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop waiting for this answer"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-btn text-btn-ink hover:bg-btn-hover"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send question"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-saffron text-white hover:brightness-105 disabled:bg-line-strong disabled:text-muted transition-colors"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
});

export default Composer;
