import { formatClock } from "@/lib/exam/useCountdown";
import type { TimerTone } from "@/lib/exam/useCountdown";
import { cn } from "@/lib/utils";

/**
 * The clock on the entrance paper.
 *
 * Deliberately quiet: one icon, one figure. The tone shifts from ink to amber
 * to red as the deadline approaches, but nothing pulses or blinks, because a
 * candidate under time pressure reads a steady number better than a frantic
 * one.
 */
const TONE_CLASS: Record<TimerTone, string> = {
  calm: "border-ink/12 bg-white/60 text-ink/75",
  warn: "border-warn/35 bg-warn/12 text-[#8a6608]",
  urgent: "border-danger/40 bg-danger/10 text-danger",
};

export function ExamTimer({ secondsLeft, tone }: { secondsLeft: number; tone: TimerTone }) {
  const label = formatClock(secondsLeft);

  return (
    <span role="timer" aria-live="off" aria-label={`Осталось ${label}`}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors duration-300",
          TONE_CLASS[tone],
        )}
      >
        <svg
          width={13}
          height={13}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 4.6V8l2.4 1.6" />
        </svg>
        <span className="tabular text-[12.5px] font-semibold">{label}</span>
      </span>
    </span>
  );
}
