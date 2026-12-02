'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PanelLeft, SlidersHorizontal, SquarePen, X } from 'lucide-react';
import type { ChatMessage, SubjectType } from '@/lib/types';
import { askVidya, ChatError, warmUpBackend } from '@/lib/chat-client';
import { detectImageQuery } from '@/lib/image';
import { detectGraphExpr } from '@/lib/graph';
import { LANGUAGES } from '@/lib/languages';
import { Logo } from '@/components/brand/Brand';
import ThemeToggle from '@/components/site/ThemeToggle';
import MessageList from './MessageList';
import EmptyState from './EmptyState';
import Composer, { ComposerHandle } from './Composer';
import LanguageMenu, { AUTO } from './LanguageMenu';
import ChatSettings, { ChatPrefs, SUBJECTS } from './ChatSettings';

const STORAGE_KEY = 'vidya-chat-v2';
const SUBJECT_NAMES: Record<SubjectType, string> = {
  math: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  cs: 'Computer Science',
  general: 'General',
};
const DEFAULT_PREFS: ChatPrefs = { subject: null, mode: 'learn', level: 'school', style: 'detailed', lang: AUTO };

/** Turns the student's settings into a short instruction the model reads before the question. */
function buildPrompt(text: string, prefs: ChatPrefs): string {
  const parts = [
    prefs.subject && `Subject: ${SUBJECT_NAMES[prefs.subject]}`,
    `Level: ${prefs.level === 'jee' ? 'JEE/NEET' : prefs.level === 'advanced' ? 'advanced' : 'school (NCERT Class 6-12)'}`,
    `Style: ${prefs.style === 'exam' ? 'exam-ready, concise' : prefs.style}`,
    prefs.mode === 'practice' && 'Mode: practice - give 3 questions for me to try, with answers at the end',
    prefs.mode === 'revise' && 'Mode: revision - quick bullet-point key facts and formulas only',
    prefs.lang !== AUTO && `Answer language: ${prefs.lang}`,
  ].filter(Boolean);
  return `[${parts.join('; ')}]\n${text}`;
}

function loadSaved(): { messages: ChatMessage[]; prefs: ChatPrefs } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return {
      messages: Array.isArray(data.messages) ? data.messages : [],
      prefs: { ...DEFAULT_PREFS, ...(data.prefs || {}) },
    };
  } catch {
    return null;
  }
}

/**
 * Saved conversation plus any deep-link (?subject=, ?lang=, ?q=).
 * Chat renders only on the client (useSearchParams sits under a Suspense boundary),
 * so reading localStorage while initialising state is safe.
 */
function initialState(params: URLSearchParams) {
  const saved = typeof window !== 'undefined' ? loadSaved() : null;
  let prefs = saved?.prefs ?? DEFAULT_PREFS;
  const subject = params.get('subject');
  if (subject && SUBJECTS.some((s) => s.id === subject)) prefs = { ...prefs, subject: subject as SubjectType };
  const lang = params.get('lang');
  if (lang && LANGUAGES.some((l) => l.name === lang)) prefs = { ...prefs, lang };
  return {
    messages: (saved?.messages ?? []).filter((m) => m.content),
    prefs,
    input: (params.get('q') ?? '').slice(0, 4000),
  };
}

export default function Chat() {
  const searchParams = useSearchParams();
  const [initial] = useState(() => initialState(new URLSearchParams(searchParams.toString())));
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [prefs, setPrefs] = useState<ChatPrefs>(initial.prefs);
  const [input, setInput] = useState(initial.input);
  const [pendingSince, setPendingSince] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const composerRef = useRef<ComposerHandle>(null);
  const abortRef = useRef<AbortController | null>(null);
  const revealRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    warmUpBackend();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-60), prefs }));
    } catch {
      // Storage full or blocked: the chat still works for this visit.
    }
  }, [messages, prefs]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (revealRef.current) clearInterval(revealRef.current);
    },
    []
  );

  const updatePrefs = (patch: Partial<ChatPrefs>) => setPrefs((p) => ({ ...p, ...patch }));

  /** Reveals the answer progressively; instant for users who prefer reduced motion. */
  const reveal = (id: string, full: string) => {
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || full.length < 80) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: full } : m)));
      return;
    }
    let shown = 0;
    const step = Math.max(6, Math.ceil(full.length / 120));
    revealRef.current = setInterval(() => {
      shown = Math.min(full.length, shown + step);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: full.slice(0, shown) } : m)));
      if (shown >= full.length && revealRef.current) clearInterval(revealRef.current);
    }, 16);
  };

  const ask = useCallback(
    async (text: string, opts: { retry?: boolean } = {}) => {
      const question = text.trim();
      if (!question || pendingSince !== null) return;

      // History sent to the model excludes error notices and any trailing failed turn.
      let base = messages.filter((m) => m.role !== 'system');
      if (opts.retry && base[base.length - 1]?.role === 'user') base = base.slice(0, -1);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: question,
        timestamp: Date.now(),
        mode: prefs.mode,
        subject: prefs.subject ?? undefined,
      };
      setMessages([...base, userMsg]);
      setInput('');
      setPendingSince(Date.now());

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const answer = await askVidya(buildPrompt(question, prefs), base, controller.signal);
        const image = detectImageQuery(question, answer);
        const graph = detectGraphExpr(question, answer);
        const id = `a-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id,
            role: 'assistant',
            content: '',
            timestamp: Date.now(),
            mode: prefs.mode,
            imageQueries: image ? [image] : undefined,
            graphExprs: graph ? [graph] : undefined,
          },
        ]);
        reveal(id, answer);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setMessages((prev) => [
            ...prev,
            { id: `e-${Date.now()}`, role: 'system', content: 'Stopped. Ask again whenever you are ready.', timestamp: Date.now(), error: { code: 'aborted', retryable: true } },
          ]);
        } else {
          const e = err instanceof ChatError ? err : new ChatError('Something went wrong. Please try again.');
          setMessages((prev) => [
            ...prev,
            { id: `e-${Date.now()}`, role: 'system', content: e.message, timestamp: Date.now(), error: { code: e.code, retryable: e.retryable } },
          ]);
        }
      } finally {
        abortRef.current = null;
        setPendingSince(null);
        composerRef.current?.focus();
      }
    },
    [messages, pendingSince, prefs]
  );

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) ask(lastUser.content, { retry: true });
  };

  const newChat = () => {
    abortRef.current?.abort();
    if (revealRef.current) clearInterval(revealRef.current);
    setMessages([]);
    setInput('');
    setConfirmReset(false);
    composerRef.current?.focus();
  };

  const started = messages.length > 0;
  const langLabel = prefs.lang === AUTO ? null : LANGUAGES.find((l) => l.name === prefs.lang)?.native;
  const placeholder = started
    ? 'Ask a follow-up…'
    : langLabel
      ? `Ask your question in ${langLabel}…`
      : 'Ask any question, in English, हिन्दी, தமிழ், বাংলা…';

  return (
    <div className="h-dvh flex flex-col bg-bg text-ink">
      {/* Top bar */}
      <header className="h-14 shrink-0 border-b border-line bg-bg/85 backdrop-blur-xl px-3 sm:px-4 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? 'Hide settings panel' : 'Show settings panel'}
            aria-expanded={sidebarOpen}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full text-ink-2 hover:bg-bg-subtle hover:text-ink"
          >
            <PanelLeft className="w-[18px] h-[18px]" />
          </button>
          <Logo />
          <nav aria-label="Main" className="hidden md:flex items-center gap-1 ml-4 text-[14px]">
            <span aria-current="page" className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink">
              Playground
            </span>
            <Link href="/focus" className="px-3 py-1.5 rounded-full text-ink-2 hover:text-ink">
              Focus Lab
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <LanguageMenu value={prefs.lang} onChange={(lang) => updatePrefs({ lang })} />
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label="Learning settings"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-surface text-ink-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <ThemeToggle />
          {started && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              aria-label="Start a new chat"
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-btn text-btn-ink text-[14px] hover:bg-btn-hover"
            >
              <SquarePen className="w-4 h-4" />
              <span className="hidden sm:inline">New chat</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 min-h-0 flex">
        {/* Settings sidebar (desktop) */}
        {sidebarOpen && (
          <aside aria-label="Learning settings" className="hidden lg:block w-[280px] shrink-0 border-r border-line bg-bg-subtle overflow-y-auto scroll-thin p-5">
            <ChatSettings prefs={prefs} onChange={updatePrefs} />
          </aside>
        )}

        {/* Conversation */}
        <main className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto scroll-thin flex flex-col">
            {started ? (
              <MessageList
                messages={messages}
                pendingSince={pendingSince}
                lang={prefs.lang}
                onFollowUp={(p) => ask(p)}
                onRetry={retry}
              />
            ) : (
              <EmptyState onPick={(t) => ask(t)} />
            )}
          </div>

          <div className="shrink-0 px-3 sm:px-6 pb-4 pt-2 bg-gradient-to-t from-bg via-bg to-transparent">
            <div className="mx-auto w-full max-w-[780px]">
              {prefs.subject && (
                <div className="mb-2 flex items-center gap-2 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-soft text-saffron-ink px-3 py-1">
                    {SUBJECT_NAMES[prefs.subject]}
                    <button type="button" aria-label="Clear subject" onClick={() => updatePrefs({ subject: null })}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                  <span className="capitalize">{prefs.mode}</span>
                </div>
              )}
              <Composer
                ref={composerRef}
                value={input}
                onChange={setInput}
                onSubmit={() => ask(input)}
                onStop={() => abortRef.current?.abort()}
                busy={pendingSince !== null}
                placeholder={placeholder}
              />
              <p className="mt-2.5 text-center text-[12px] text-muted">
                Vidya can make mistakes. Check important answers with your NCERT textbook.
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* Settings sheet (mobile / tablet) */}
      {sheetOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Learning settings">
          <button type="button" aria-label="Close settings" className="absolute inset-0 bg-ink/40" onClick={() => setSheetOpen(false)} />
          <div className="relative max-h-[85dvh] overflow-y-auto rounded-t-[28px] border-t border-line bg-bg p-5 pb-8 animate-rise">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[17px] font-medium">Learning settings</h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="h-9 px-4 rounded-full bg-btn text-btn-ink text-[14px]"
              >
                Done
              </button>
            </div>
            <ChatSettings prefs={prefs} onChange={updatePrefs} />
          </div>
        </div>
      )}

      {/* New chat confirmation */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="reset-title">
          <button type="button" aria-label="Cancel" className="absolute inset-0 bg-ink/40" onClick={() => setConfirmReset(false)} />
          <div className="relative w-full max-w-[380px] rounded-3xl border border-line bg-surface p-6 shadow-float animate-rise">
            <h2 id="reset-title" className="text-[18px] font-medium">
              Start a new chat?
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
              This clears the current conversation from this device. Your settings stay as they are.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmReset(false)}
                className="h-10 px-4 rounded-full border border-line text-[14px] hover:border-line-strong"
              >
                Cancel
              </button>
              <button type="button" onClick={newChat} className="h-10 px-4 rounded-full bg-btn text-btn-ink text-[14px] hover:bg-btn-hover">
                New chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
