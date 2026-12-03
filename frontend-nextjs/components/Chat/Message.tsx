'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Languages, Lightbulb, Loader2, RotateCcw, Square, Volume2 } from 'lucide-react';
import type { ChatMessage } from '@/lib/types';
import { speechLangFor } from '@/lib/languages';
import { fetchEducationalImage } from '@/lib/image';
import { detectIndianLanguage, translateToEnglish, TranslationResult } from '@/lib/translate';
import { LogoMark } from '@/components/brand/Brand';
import EducationalBlock from './EducationalBlock';
import GraphCard from '../Media/GraphCard';
import ImageCard from '../Media/ImageCard';

interface MessageProps {
  message: ChatMessage;
  lang: string;
  isLatest: boolean;
  onFollowUp: (prompt: string) => void;
  onRetry: () => void;
}

function InlineImages({ queries }: { queries: string[] }) {
  const [images, setImages] = useState<{ url: string; title: string }[]>([]);
  const key = queries.join('|');

  useEffect(() => {
    let cancelled = false;
    key
      .split('|')
      .filter(Boolean)
      .forEach((q) =>
        fetchEducationalImage(q).then((res) => {
          if (cancelled || !res.url) return;
          setImages((prev) => (prev.some((i) => i.url === res.url) ? prev : [...prev, { url: res.url!, title: res.title || q }]));
        })
      );
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (images.length === 0) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-4">
      {images.map((img) => (
        <ImageCard key={img.url} url={img.url} title={img.title} />
      ))}
    </div>
  );
}

function ActionButton({
  onClick,
  label,
  children,
  pressed,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-line text-[13px] text-ink-2 hover:text-ink hover:border-line-strong hover:bg-surface transition-colors"
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

export default function Message({ message, lang, isLatest, onFollowUp, onRetry }: MessageProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [showEnglish, setShowEnglish] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateStatus, setTranslateStatus] = useState('Translating…');
  const [translateError, setTranslateError] = useState<string | null>(null);

  // Only answers written in an Indian script get a translate button.
  const sourceLanguage = useMemo(
    () => (message.role === 'assistant' ? detectIndianLanguage(message.content, lang) : null),
    [message.role, message.content, lang]
  );

  // Media requested inline by the model, plus anything detected for this turn.
  const { graphs, images } = useMemo(() => {
    const graphs = new Set(message.graphExprs ?? []);
    const images = new Set(message.imageQueries ?? []);
    for (const m of message.content.matchAll(/\[GRAPH:\s*([^\]]+)\]/gi)) if (m[1]?.trim()) graphs.add(m[1].trim());
    for (const m of message.content.matchAll(/\[IMAGE:\s*([^\]]+)\]/gi)) if (m[1]?.trim()) images.add(m[1].trim());
    return { graphs: [...graphs], images: [...images] };
  }, [message.content, message.graphExprs, message.imageQueries]);

  useEffect(() => () => {
    if (speaking) window.speechSynthesis?.cancel();
  }, [speaking]);

  if (message.role === 'user') {
    return (
      <div className="flex justify-end animate-rise">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-3xl rounded-br-lg bg-indigo-soft px-5 py-3 text-[16px] leading-relaxed text-ink whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.role === 'system') {
    return (
      <div role="alert" className="flex gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3.5 animate-rise">
        <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-[15px] text-ink">{message.content}</p>
          {message.error?.retryable && isLatest && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink hover:underline underline-offset-4"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const shown = showEnglish && translation ? translation.text : message.content;

  const handleTranslate = async () => {
    if (translating) return;
    if (showEnglish) {
      setShowEnglish(false);
      return;
    }
    if (translation) {
      setShowEnglish(true);
      return;
    }
    if (!sourceLanguage) return;
    setTranslating(true);
    setTranslateError(null);
    try {
      setTranslateStatus('Translating…');
      setTranslation(await translateToEnglish(message.content, sourceLanguage, setTranslateStatus));
      setShowEnglish(true);
    } catch (err) {
      setTranslateError((err as Error).message);
    } finally {
      setTranslating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked; nothing useful to show.
    }
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    // Speak the prose, not raw LaTeX or Markdown symbols.
    const plain = shown
      .replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ' ')
      .replace(/\[(IMAGE|GRAPH):[^\]]*\]/gi, ' ')
      .replace(/[#*_`>|]/g, ' ');
    const u = new SpeechSynthesisUtterance(plain);
    u.lang = showEnglish ? 'en-IN' : speechLangFor(plain, lang);
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang === u.lang);
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  return (
    <article className="flex gap-3 animate-rise" aria-label="Vidya's answer">
      <LogoMark className="w-8 h-8 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {showEnglish && translation && (
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-soft px-3 py-1 text-[12px] text-indigo">
            <Languages className="w-3.5 h-3.5" />
            {translation.via === 'device'
              ? `Translated from ${sourceLanguage} on your device`
              : `English version by Vidya · wording may differ from the original`}
          </p>
        )}
        <div lang={showEnglish ? 'en' : undefined}>
          <EducationalBlock content={shown} />
        </div>

        {graphs.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-4">
            {graphs.map((expr) => (
              <GraphCard key={expr} expr={expr} title={`y = ${expr.replace(/^\s*y\s*=\s*/i, '')}`} />
            ))}
          </div>
        )}
        {images.length > 0 && <InlineImages key={images.join('|')} queries={images} />}

        {message.content && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <ActionButton onClick={handleCopy} label={copied ? 'Copied' : 'Copy'}>
              {copied ? <Check className="w-3.5 h-3.5 text-teal" /> : <Copy className="w-3.5 h-3.5" />}
            </ActionButton>
            <ActionButton onClick={handleSpeak} label={speaking ? 'Stop' : 'Listen'} pressed={speaking}>
              {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
            </ActionButton>
            {sourceLanguage && (
              <ActionButton
                onClick={handleTranslate}
                label={translating ? translateStatus : showEnglish ? `Show ${sourceLanguage}` : 'Translate to English'}
                pressed={showEnglish}
              >
                {translating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
              </ActionButton>
            )}
            {isLatest && (
              <ActionButton
                onClick={() => onFollowUp('Explain that again more simply, with an everyday example.')}
                label="Explain simpler"
              >
                <Lightbulb className="w-3.5 h-3.5" />
              </ActionButton>
            )}
          </div>
        )}
        {translateError && (
          <p role="alert" className="mt-2 text-[13px] text-danger">
            {translateError}
          </p>
        )}
      </div>
    </article>
  );
}
