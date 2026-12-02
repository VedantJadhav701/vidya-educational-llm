'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  GameMode,
  Difficulty,
  GameState,
  Question,
  MemoryGridConfig,
  SessionResultData,
  UserFocusStats,
} from '@/lib/focus/types';
import { generateMathQuestion } from '@/lib/focus/math';
import { generatePatternQuestion } from '@/lib/focus/patterns';
import { generateMemoryConfig } from '@/lib/focus/memory';
import { getScienceQuestion } from '@/lib/focus/science';
import { getLogicQuestion } from '@/lib/focus/logic';
import { calculateAnswerScore, calculateFinalFocusScore } from '@/lib/focus/scoring';
import { getStoredFocusStats, saveSessionResult } from '@/lib/focus/storage';

import FocusHeader from './FocusHeader';
import ModeSelector from './ModeSelector';
import GameContainer from './GameContainer';
import SessionResult from './SessionResult';
import FocusOrb from './FocusOrb';

export default function FocusLab() {
  const [stats, setStats] = useState<UserFocusStats>({
    todayFocusScore: 0,
    bestScore: 0,
    sessionsCompleted: 0,
    lastSessionDate: '',
  });

  const [gameState, setGameState] = useState<GameState>({
    mode: 'math',
    difficulty: 'easy',
    duration: 60,
    status: 'idle',
    timeRemaining: 60,
    currentQuestionIndex: 0,
    questionsSolved: 0,
    correctAnswers: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalResponseTimeMs: 0,
    score: 0,
    lastAnswerResult: null,
  });

  const [currentQuestion, setCurrentQuestion] = useState<Question | undefined>(undefined);
  const [memoryConfig, setMemoryConfig] = useState<MemoryGridConfig | undefined>(undefined);
  const [lastResultData, setLastResultData] = useState<SessionResultData | null>(null);
  
  // Track seen questions during active session to prevent duplicates
  const seenQuestionsRef = useRef<Set<string>>(new Set());

  // Load stored stats after hydration; localStorage does not exist during server rendering.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStats(getStoredFocusStats());
  }, []);

  // Helper to fetch/generate next question based on active mode
  const loadNextChallenge = useCallback(
    (mode: GameMode, diff: Difficulty) => {
      setGameState((prev) => ({ ...prev, lastAnswerResult: null }));

      if (mode === 'math') {
        setCurrentQuestion(generateMathQuestion(diff, seenQuestionsRef.current));
      } else if (mode === 'pattern') {
        setCurrentQuestion(generatePatternQuestion(diff, seenQuestionsRef.current));
      } else if (mode === 'science') {
        setCurrentQuestion(getScienceQuestion(diff, seenQuestionsRef.current));
      } else if (mode === 'logic') {
        setCurrentQuestion(getLogicQuestion(diff, seenQuestionsRef.current));
      } else if (mode === 'memory') {
        setMemoryConfig(generateMemoryConfig(diff));
      }
    },
    []
  );

  // Start Session
  const handleStartSession = () => {
    seenQuestionsRef.current.clear();
    setGameState((prev) => ({
      ...prev,
      status: 'playing',
      timeRemaining: prev.duration,
      currentQuestionIndex: 0,
      questionsSolved: 0,
      correctAnswers: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalResponseTimeMs: 0,
      score: 0,
      lastAnswerResult: null,
    }));
    setLastResultData(null);
    loadNextChallenge(gameState.mode, gameState.difficulty);
  };

  // Timer Tick Loop
  useEffect(() => {
    if (gameState.status !== 'playing') return;

    const timer = setInterval(() => {
      setGameState((prev) => {
        if (prev.timeRemaining <= 1) {
          clearInterval(timer);
          return { ...prev, timeRemaining: 0, status: 'completed' };
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.status]);

  // Complete Session Logic
  useEffect(() => {
    if (gameState.status === 'completed') {
      const accuracy =
        gameState.questionsSolved > 0
          ? Math.round((gameState.correctAnswers / gameState.questionsSolved) * 100)
          : 0;

      const avgSpeedSec =
        gameState.questionsSolved > 0
          ? Number((gameState.totalResponseTimeMs / gameState.questionsSolved / 1000).toFixed(1))
          : 0;

      const finalScore = calculateFinalFocusScore(gameState.score, accuracy, gameState.bestStreak);

      const result: SessionResultData = {
        mode: gameState.mode,
        difficulty: gameState.difficulty,
        score: finalScore,
        accuracy,
        questionsSolved: gameState.questionsSolved,
        correctAnswers: gameState.correctAnswers,
        avgResponseTimeSec: avgSpeedSec,
        bestStreak: gameState.bestStreak,
        date: new Date().toISOString(),
      };

      // Runs once when the timer completes the session; also persists to localStorage.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLastResultData(result);
      const updatedStats = saveSessionResult(result);
      setStats(updatedStats);
    }
  }, [gameState.status, gameState.score, gameState.questionsSolved, gameState.correctAnswers, gameState.totalResponseTimeMs, gameState.bestStreak, gameState.mode, gameState.difficulty]);

  // Process User Answer
  const handleUserAnswer = (userAns: string, isCorrect: boolean, responseTimeMs: number) => {
    const newStreak = isCorrect ? gameState.currentStreak + 1 : 0;
    const newBestStreak = Math.max(gameState.bestStreak, newStreak);
    const addedScore = isCorrect
      ? calculateAnswerScore(responseTimeMs, gameState.currentStreak, gameState.difficulty)
      : 0;

    setGameState((prev) => ({
      ...prev,
      questionsSolved: prev.questionsSolved + 1,
      correctAnswers: isCorrect ? prev.correctAnswers + 1 : prev.correctAnswers,
      currentStreak: newStreak,
      bestStreak: newBestStreak,
      totalResponseTimeMs: prev.totalResponseTimeMs + responseTimeMs,
      score: prev.score + addedScore,
      lastAnswerResult: isCorrect ? 'correct' : 'incorrect',
    }));

    // Immediately load next question
    setTimeout(() => {
      loadNextChallenge(gameState.mode, gameState.difficulty);
    }, 300);
  };

  // Process Memory Matrix Complete
  const handleMemoryComplete = (isCorrect: boolean, responseTimeMs: number) => {
    handleUserAnswer(isCorrect ? 'correct' : 'incorrect', isCorrect, responseTimeMs);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-bg text-ink">
      <FocusHeader
        stats={stats}
        isPlaying={gameState.status === 'playing' || gameState.status === 'paused'}
        onExitPlay={() => setGameState((prev) => ({ ...prev, status: 'paused' }))}
      />

      <main className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
        {gameState.status === 'idle' && (
          <>
            <div className="absolute inset-x-0 top-0 h-[420px] hero-glow opacity-70 pointer-events-none" aria-hidden="true" />
            <div className="relative w-full flex flex-col items-center text-center gap-10">
              <div className="flex flex-col items-center">
                <FocusOrb status="idle" size="md" />
                <h1 className="mt-6 font-display text-[44px] sm:text-[60px] leading-[1.03] tracking-[-0.02em] text-balance">
                  A one-minute reset for your mind
                </h1>
                <p className="mt-4 text-[17px] text-ink-2 max-w-[520px] text-balance">
                  Short warm-ups in maths, patterns, memory, science and logic. Clear your head, then get back to studying.
                </p>
              </div>
              <ModeSelector
                selectedMode={gameState.mode}
                onSelectMode={(m) => setGameState((prev) => ({ ...prev, mode: m }))}
                duration={gameState.duration}
                onSelectDuration={(d) => setGameState((prev) => ({ ...prev, duration: d, timeRemaining: d }))}
                difficulty={gameState.difficulty}
                onSelectDifficulty={(diff) => setGameState((prev) => ({ ...prev, difficulty: diff }))}
                onStart={handleStartSession}
              />
              <p className="text-[14px] text-muted">
                {stats.sessionsCompleted > 0
                  ? `${stats.sessionsCompleted} session${stats.sessionsCompleted === 1 ? '' : 's'} completed on this device`
                  : 'Scores are saved only on this device.'}
              </p>
            </div>
          </>
        )}

        {gameState.status === 'playing' && (
          <GameContainer
            gameState={gameState}
            currentQuestion={currentQuestion}
            memoryConfig={memoryConfig}
            onAnswer={handleUserAnswer}
            onMemoryComplete={handleMemoryComplete}
            onPause={() => setGameState((prev) => ({ ...prev, status: 'paused' }))}
          />
        )}

        {gameState.status === 'completed' && lastResultData && (
          <SessionResult result={lastResultData} onPlayAgain={handleStartSession} />
        )}
      </main>

      {gameState.status === 'paused' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" aria-hidden="true" />
          <div className="relative w-full max-w-[380px] rounded-[28px] border border-line bg-surface p-7 shadow-float text-center">
            <div className="flex justify-center">
              <FocusOrb status="idle" size="sm" />
            </div>
            <h2 id="pause-title" className="mt-4 font-display text-[32px] leading-tight">
              Paused
            </h2>
            <p className="mt-2 text-[15px] text-ink-2">Take a breath. The clock is stopped.</p>
            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                autoFocus
                onClick={() => setGameState((prev) => ({ ...prev, status: 'playing' }))}
                className="h-12 rounded-full bg-btn text-btn-ink text-[15px] font-medium hover:bg-btn-hover"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => setGameState((prev) => ({ ...prev, status: 'idle' }))}
                className="h-12 rounded-full border border-line-strong text-[15px] hover:border-ink-2"
              >
                End session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
