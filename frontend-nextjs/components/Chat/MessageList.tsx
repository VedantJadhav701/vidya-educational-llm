'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/lib/types';
import Message from './Message';
import PreparingAnswerIndicator from './PreparingAnswerIndicator';

interface MessageListProps {
  messages: ChatMessage[];
  pendingSince: number | null;
  lang: string;
  onFollowUp: (prompt: string) => void;
  onRetry: () => void;
}

export default function MessageList({ messages, pendingSince, lang, onFollowUp, onRetry }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, pendingSince]);

  return (
    <div className="mx-auto w-full max-w-[780px] px-4 sm:px-6 py-8 flex flex-col gap-8">
      {messages.map((m, i) => (
        <Message
          key={m.id}
          message={m}
          lang={lang}
          isLatest={i === messages.length - 1 && pendingSince === null}
          onFollowUp={onFollowUp}
          onRetry={onRetry}
        />
      ))}
      {pendingSince !== null && <PreparingAnswerIndicator startedAt={pendingSince} />}
      <div ref={endRef} />
    </div>
  );
}
