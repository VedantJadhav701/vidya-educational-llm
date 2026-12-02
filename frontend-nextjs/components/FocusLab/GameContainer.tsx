'use client';

import { useEffect, useRef } from 'react';
import { Question, MemoryGridConfig, GameState } from '@/lib/focus/types';
import { motion, AnimatePresence } from 'framer-motion';
import FocusTimer from './FocusTimer';
import MemoryMatrix from './MemoryMatrix';
import FocusOrb from './FocusOrb';

/** Milliseconds since a challenge appeared. Called only from event handlers. */
const elapsedSince = (start: number) => Date.now() - start;

interface GameContainerProps {
  gameState: GameState;
  currentQuestion?: Question;
  memoryConfig?: MemoryGridConfig;
  onAnswer: (userAnswer: string, isCorrect: boolean, responseTimeMs: number) => void;
  onMemoryComplete: (isCorrect: boolean, responseTimeMs: number) => void;
  onPause: () => void;
}

export default function GameContainer({
  gameState,
  currentQuestion,
  memoryConfig,
  onAnswer,
  onMemoryComplete,
  onPause,
}: GameContainerProps) {
  // When the current challenge appeared, for response-time scoring.
  const startRef = useRef(0);

  useEffect(() => {
    startRef.current = Date.now();
  }, [currentQuestion, memoryConfig]);

  // Keyboard navigation shortcuts (1-4 for options, Esc to pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.status !== 'playing') return;

      if (e.key === 'Escape') {
        onPause();
        return;
      }

      if (currentQuestion && currentQuestion.options) {
        const optionIndex = parseInt(e.key, 10) - 1;
        if (optionIndex >= 0 && optionIndex < currentQuestion.options.length) {
          const selectedOption = currentQuestion.options[optionIndex];
          const responseTime = elapsedSince(startRef.current);
          const isCorrect = selectedOption === currentQuestion.correctAnswer;
          onAnswer(selectedOption, isCorrect, responseTime);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.status, currentQuestion, onAnswer, onPause]);

  const handleOptionClick = (option: string) => {
    if (!currentQuestion) return;
    const responseTime = elapsedSince(startRef.current);
    const isCorrect = option === currentQuestion.correctAnswer;
    onAnswer(option, isCorrect, responseTime);
  };

  const handleMemoryFinish = (userSelections: number[]) => {
    if (!memoryConfig) return;
    const responseTime = elapsedSince(startRef.current);
    const expected = [...memoryConfig.highlightedCells].sort((a, b) => a - b);
    const actual = [...userSelections].sort((a, b) => a - b);
    const isCorrect =
      expected.length === actual.length && expected.every((val, idx) => val === actual[idx]);

    onMemoryComplete(isCorrect, responseTime);
  };

  const orbStatus =
    gameState.lastAnswerResult === 'correct'
      ? 'correct'
      : gameState.lastAnswerResult === 'incorrect'
      ? 'incorrect'
      : 'idle';

  return (
    <div className="w-full max-w-[640px] mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full bg-saffron-soft text-saffron-ink px-3.5 py-1.5 text-[13px] font-medium capitalize">
          {gameState.mode} · {gameState.difficulty}
        </span>
        <FocusOrb status={orbStatus} size="sm" />
        <span className="text-[13px] text-muted tabular-nums">
          {gameState.correctAnswers}/{gameState.questionsSolved} correct
          {gameState.currentStreak >= 2 && <span className="ml-2 text-saffron-ink">· {gameState.currentStreak} streak</span>}
        </span>
      </div>

      <FocusTimer timeRemaining={gameState.timeRemaining} totalDuration={gameState.duration} />

      <div className="h-8 flex items-center justify-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {gameState.lastAnswerResult && (
            <motion.p
              key={gameState.questionsSolved}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`rounded-full px-4 py-1 text-[14px] font-medium ${
                gameState.lastAnswerResult === 'correct' ? 'bg-teal-soft text-teal' : 'bg-bg-subtle text-muted'
              }`}
            >
              {gameState.lastAnswerResult === 'correct' ? 'Correct' : 'Not quite'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="rounded-[28px] border border-line bg-surface p-6 sm:p-10 shadow-float min-h-[300px] flex flex-col items-center justify-center">
        {gameState.mode === 'memory' && memoryConfig ? (
          <MemoryMatrix
            key={`${gameState.questionsSolved}-${memoryConfig.highlightedCells.join(',')}`}
            config={memoryConfig}
            onComplete={handleMemoryFinish}
          />
        ) : currentQuestion ? (
          <div className="w-full flex flex-col items-center text-center gap-7">
            {currentQuestion.category && (
              <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">{currentQuestion.category}</span>
            )}
            <h2 className="font-display text-[32px] sm:text-[44px] leading-[1.1] tracking-[-0.01em] text-ink text-balance">
              {currentQuestion.question}
            </h2>
            {currentQuestion.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {currentQuestion.options.map((opt, idx) => (
                  <motion.button
                    key={`${opt}-${idx}`}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleOptionClick(opt)}
                    className="group flex items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-3.5 text-left hover:border-ink hover:bg-surface transition-colors"
                  >
                    <kbd className="shrink-0 w-7 h-7 rounded-lg border border-line bg-surface inline-flex items-center justify-center font-mono text-[12px] text-muted group-hover:text-ink">
                      {idx + 1}
                    </kbd>
                    <span className="flex-1 text-[16px] font-medium text-ink">{opt}</span>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <p className="text-center text-[13px] text-muted">
        Press <kbd className="font-mono">1</kbd>–<kbd className="font-mono">4</kbd> to answer · <kbd className="font-mono">Esc</kbd> to pause
      </p>
    </div>
  );
}
