import type { Metadata } from 'next';
import FocusLab from '@/components/FocusLab/FocusLab';

export const metadata: Metadata = {
  title: 'Focus Lab',
  description:
    'One-minute brain warm-ups for students: mental maths, number patterns, memory, NCERT science facts and logic puzzles.',
};

export default function FocusPage() {
  return <FocusLab />;
}
