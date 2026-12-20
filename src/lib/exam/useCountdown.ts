import { useEffect, useState } from "react";

/** Length of the whole sitting: twenty minutes, wall-clock, no extensions. */
export const EXAM_DURATION_SEC = 20 * 60;

/** Whole seconds left on a deadline, clamped at zero. */
export function remainingSeconds(deadline: number, now: number): number {
  return Math.max(0, Math.floor((deadline - now) / 1000));
}

/** "19:42" — minutes are not padded, seconds always are. Never negative. */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** warn under 5 min, urgent under 1 min, calm otherwise. */
export type TimerTone = "calm" | "warn" | "urgent";

export function timerTone(secondsLeft: number): TimerTone {
  if (secondsLeft <= 60) return "urgent";
  if (secondsLeft <= 300) return "warn";
  return "calm";
}

export interface Countdown {
  secondsLeft: number;
  label: string;
  tone: TimerTone;
  expired: boolean;
}

const CALM_ZERO: Countdown = {
  secondsLeft: EXAM_DURATION_SEC,
  label: formatClock(EXAM_DURATION_SEC),
  tone: "calm",
  expired: false,
};

/**
 * Counts down to `deadlineMs`. Anchored to wall-clock (never counts ticks), so
 * a backgrounded tab or a throttled interval cannot drift or steal time.
 * Returns the calm zero-state when `deadlineMs` is null.
 */
export function useCountdown(deadlineMs: number | null): Countdown {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    deadlineMs === null ? EXAM_DURATION_SEC : remainingSeconds(deadlineMs, Date.now()),
  );

  useEffect(() => {
    if (deadlineMs === null) return;

    const read = () => {
      const left = remainingSeconds(deadlineMs, Date.now());
      setSecondsLeft(left);
      return left;
    };

    // Re-sync as soon as the deadline changes so a restart never shows the
    // previous sitting's clock for a second.
    const initial = read();
    if (initial <= 0) return;

    const id = window.setInterval(() => {
      if (read() <= 0) window.clearInterval(id);
    }, 1000);

    return () => window.clearInterval(id);
  }, [deadlineMs]);

  if (deadlineMs === null) return CALM_ZERO;

  return {
    secondsLeft,
    label: formatClock(secondsLeft),
    tone: timerTone(secondsLeft),
    expired: secondsLeft <= 0,
  };
}
