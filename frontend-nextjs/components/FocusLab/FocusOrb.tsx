'use client';

import { motion } from 'framer-motion';

interface FocusOrbProps {
  status?: 'idle' | 'correct' | 'incorrect';
  size?: 'sm' | 'md' | 'lg';
}

/** A breathing diya-like glow that reacts to answers. */
export default function FocusOrb({ status = 'idle', size = 'md' }: FocusOrbProps) {
  const dim = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';
  const core =
    status === 'correct'
      ? 'from-teal to-[#7fe0d3]'
      : status === 'incorrect'
        ? 'from-line-strong to-muted'
        : 'from-saffron to-[#ffc38f]';
  const halo = status === 'correct' ? 'bg-teal' : status === 'incorrect' ? 'bg-muted' : 'bg-saffron';

  return (
    <div className={`relative flex items-center justify-center ${dim}`} aria-hidden="true">
      <motion.div
        animate={{ scale: [1, 1.35, 1], opacity: [0.25, 0.45, 0.25] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
        className={`absolute inset-0 rounded-full blur-md ${halo}`}
      />
      <motion.div
        key={status}
        animate={status === 'correct' ? { scale: [1, 1.18, 1] } : { scale: [1, 1.04, 1] }}
        transition={{ duration: 0.4 }}
        className={`relative w-full h-full rounded-full bg-gradient-to-br ${core} ring-1 ring-white/40`}
      />
    </div>
  );
}
