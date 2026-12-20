import { motion, useReducedMotion } from "motion/react";
import { CEFR_LEVELS } from "@/types";
import type { ExamResult } from "@/lib/exam/types";
import { EXAM_SECTION_LABEL } from "@/lib/exam/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/primitives";

/*
 * The candidate's own screen.
 *
 * It is the only page in Lingua that belongs to the person being taught rather
 * than the tutor, so it is built like a printed assessment slip: one claim, the
 * band that claim sits inside, then the evidence. Everything animates in once
 * and then stops.
 */

const EASE = [0.23, 1, 0.32, 1] as const;

function confidenceLine(confidence: number): string {
  if (confidence >= 0.75) return "Мы уверены в этом результате.";
  if (confidence >= 0.5) return "Мы достаточно уверены в этом результате.";
  return "Мы уверены в целом, но картина неполная.";
}

function bandColour(pct: number): string {
  if (pct >= 70) return "var(--color-ok)";
  if (pct >= 45) return "var(--color-warn)";
  return "var(--color-brand)";
}

export function ExamResultView({
  result,
  onRestart,
  onExit,
}: {
  result: ExamResult;
  onRestart?: () => void;
  onExit?: () => void;
}) {
  const reduce = useReducedMotion();
  const lowIndex = CEFR_LEVELS.indexOf(result.rangeLow);
  const highIndex = CEFR_LEVELS.indexOf(result.rangeHigh);

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-9 px-5 py-10 sm:px-8 sm:py-14">
      {/* Headline */}
      <header className="flex flex-col gap-2">
        <motion.p
          className="text-[11px] font-bold tracking-[0.18em] text-muted uppercase"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          Ваш уровень английского
        </motion.p>
        <motion.h1
          className="flex flex-wrap items-baseline gap-x-3 text-[clamp(27px,5.6vw,44px)] leading-[1.08] font-bold tracking-[-0.025em] text-ink"
          initial={reduce ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.06 }}
        >
          {/* The trailing space keeps the sentence readable to screen readers,
              which do not honour the flex gap. */}
          <span>Вероятно, ваш уровень — </span>
          <span
            className="tabular text-[clamp(34px,7.2vw,58px)] leading-[1] font-extrabold text-brand"
            data-testid="exam-level"
          >
            {result.level}
          </span>
        </motion.h1>
      </header>

      {/* Band */}
      <section className="flex flex-col gap-3" aria-label="Наиболее вероятный диапазон">
        <ol className="flex items-center gap-1.5 sm:gap-2.5">
          {CEFR_LEVELS.map((level, index) => {
            const inBand = index >= lowIndex && index <= highIndex;
            const isDecided = level === result.level;
            return (
              <motion.li
                key={level}
                className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: 0.24 + index * 0.04 }}
              >
                <span
                  className={cn(
                    "h-1.5 w-full rounded-full",
                    inBand ? "bg-brand/70" : "bg-ink/12",
                  )}
                  aria-hidden
                />
                <span className="relative flex h-2 items-center justify-center" aria-hidden>
                  {isDecided && <span className="size-2 rounded-full bg-brand" />}
                </span>
                <span
                  className={cn(
                    "tabular text-[13px] font-bold sm:text-sm",
                    isDecided ? "text-ink" : inBand ? "text-ink/70" : "text-ink/35",
                  )}
                >
                  {level}
                </span>
              </motion.li>
            );
          })}
        </ol>
        <p className="text-[13px] text-muted">
          Скорее всего, между{" "}
          <strong className="font-semibold text-ink">{result.rangeLow}</strong> и{" "}
          <strong className="font-semibold text-ink">{result.rangeHigh}</strong>.
        </p>
      </section>

      {/* Confidence */}
      <motion.section
        className="flex flex-col gap-2"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.44 }}
      >
        <p className="text-sm text-ink/80">{confidenceLine(result.confidence)}</p>
        <div className="h-1 w-full overflow-hidden rounded-full bg-ink/10">
          <motion.div
            className="h-full rounded-full bg-ink/45"
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.round(result.confidence * 100)}%` }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
          />
        </div>
      </motion.section>

      {/* Section breakdown */}
      <section className="flex flex-col gap-3.5" aria-label="Результаты по частям">
        <h2 className="text-[11px] font-bold tracking-[0.16em] text-muted uppercase">
          Как прошла каждая часть
        </h2>
        <ul className="flex flex-col gap-3">
          {result.sections.map((section, index) => (
            <li key={section.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
              <span className="truncate text-[13px] font-semibold text-ink">
                {EXAM_SECTION_LABEL[section.id] ?? section.label}
              </span>
              <span className="tabular text-[12px] font-semibold text-muted">
                {section.earned.toFixed(1)} / {section.available}
              </span>
              <div
                className="col-span-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
                role="img"
                aria-label={`${EXAM_SECTION_LABEL[section.id] ?? section.label}: ${section.pct} процентов`}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: bandColour(section.pct) }}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${section.pct}%` }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.6 + index * 0.06 }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Notes */}
      <motion.section
        className="flex flex-col gap-2"
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE, delay: 1.1 }}
        aria-label="Заметки к результату"
      >
        <ul className="flex flex-col gap-1.5">
          {result.notes.map((note) => (
            <li key={note} className="flex gap-2.5 text-[13px] leading-[1.5] text-ink/70">
              <span className="mt-[7px] size-1 shrink-0 rounded-full bg-ink/25" aria-hidden />
              {note}
            </li>
          ))}
        </ul>
      </motion.section>

      {/* Actions */}
      <motion.div
        className="flex flex-wrap items-center gap-2.5 border-t border-ink/10 pt-6"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE, delay: 1.25 }}
      >
        {onRestart && (
          <Button variant="secondary" onClick={onRestart}>
            Пройти ещё раз
          </Button>
        )}
        {onExit && (
          <Button variant="primary" onClick={onExit}>
            Готово
          </Button>
        )}
      </motion.div>
    </div>
  );
}
