'use client';

interface FocusTimerProps {
  timeRemaining: number;
  totalDuration: number;
}

export default function FocusTimer({ timeRemaining, totalDuration }: FocusTimerProps) {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const formatted = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const progress = Math.max(0, Math.min(100, (timeRemaining / totalDuration) * 100));
  const low = timeRemaining <= 10;

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex items-center justify-between text-[14px]">
        <span className="text-muted">Time left</span>
        <span className={`font-mono font-medium tabular-nums ${low ? 'text-danger' : 'text-ink'}`} aria-live={low ? 'polite' : 'off'}>
          {formatted}
        </span>
      </div>
      <div
        className="w-full h-2 rounded-full bg-bg-subtle overflow-hidden"
        role="progressbar"
        aria-label="Time remaining"
        aria-valuemin={0}
        aria-valuemax={totalDuration}
        aria-valuenow={timeRemaining}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${low ? 'bg-danger' : 'bg-saffron'}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
