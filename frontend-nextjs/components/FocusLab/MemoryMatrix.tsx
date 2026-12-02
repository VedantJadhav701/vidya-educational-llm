'use client';

import { useState, useEffect } from 'react';
import { MemoryGridConfig } from '@/lib/focus/types';
import { motion } from 'framer-motion';

interface MemoryMatrixProps {
  config: MemoryGridConfig;
  onComplete: (userSelections: number[]) => void;
}

export default function MemoryMatrix({ config, onComplete }: MemoryMatrixProps) {
  const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
  const [selectedCells, setSelectedCells] = useState<number[]>([]);

  // Each new grid remounts this component (keyed by the parent), so state starts fresh.
  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('recall');
    }, config.displayDurationMs);

    return () => clearTimeout(timer);
  }, [config]);

  const handleCellClick = (index: number) => {
    if (phase !== 'recall') return;
    if (selectedCells.includes(index)) return;

    const updated = [...selectedCells, index];
    setSelectedCells(updated);

    if (updated.length === config.highlightedCells.length) {
      onComplete(updated);
    }
  };

  const gridColsClass =
    config.size === 3 ? 'grid-cols-3' : config.size === 4 ? 'grid-cols-4' : 'grid-cols-5';

  return (
    <div className="flex flex-col items-center gap-4 w-full select-none">
      <div className="text-center mb-2">
        <p className="text-[15px] font-medium text-ink" aria-live="polite">
          {phase === 'memorize'
            ? 'Remember the highlighted tiles'
            : `Tap the ${config.highlightedCells.length} tiles you remember (${selectedCells.length}/${config.highlightedCells.length})`}
        </p>
      </div>

      {/* Grid Container */}
      <div
        className={`grid ${gridColsClass} gap-2 p-3 rounded-2xl bg-bg-subtle border border-line max-w-[320px] sm:max-w-[360px] w-full aspect-square`}
      >
        {Array.from({ length: config.size * config.size }).map((_, idx) => {
          const isHighlighted = config.highlightedCells.includes(idx);
          const isSelected = selectedCells.includes(idx);

          let cellStyle = 'bg-surface border-line hover:border-line-strong';
          if (phase === 'memorize' && isHighlighted) {
            cellStyle = 'bg-saffron border-saffron shadow-card';
          } else if (phase === 'recall' && isSelected) {
            cellStyle = 'bg-btn border-btn';
          }

          return (
            <motion.button
              key={idx}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCellClick(idx)}
              disabled={phase !== 'recall'}
              aria-label={`Tile ${idx + 1}${isSelected ? ', selected' : ''}`}
              className={`rounded-xl border transition-colors disabled:cursor-default ${cellStyle}`}
            />
          );
        })}
      </div>
    </div>
  );
}
