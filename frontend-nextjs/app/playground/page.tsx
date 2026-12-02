import type { Metadata } from 'next';
import { Suspense } from 'react';
import Chat from '@/components/Chat/Chat';

export const metadata: Metadata = {
  title: 'Playground',
  description:
    'Ask Vidya any NCERT Maths or Science question in English or 10 Indian languages and get a clear, step-by-step answer.',
};

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-bg" aria-busy="true" />}>
      <Chat />
    </Suspense>
  );
}
