import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { MatchQuestion } from "@/lib/exam/types";
import { cn } from "@/lib/utils";

/**
 * Matching section, drawn as two columns facing each other across a wide
 * corridor.
 *
 * The candidate grabs the dot on a left card and drags a soft thread across to
 * the reply that fits; the thread draws itself in, both ends pulse and a spark
 * runs along it. Tapping a dot then a card does the same thing without a mouse.
 *
 * Answers are stored exactly as the scorer expects — a map from the left index
 * to the chosen right-hand string — so a reply can never be used twice.
 */

type Anchor = { x: number; y: number };

const BRAND = "#E65F2B";

function hash(text: string) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

/** Stable shuffle so a paper never reshuffles between renders. */
function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let state = seed || 1;
  for (let index = out.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = state % (index + 1);
    [out[index], out[swap]] = [out[swap], out[index]];
  }
  return out;
}

/**
 * A thread that leaves and meets its cards flat-on, then bows upward very
 * slightly so it reads as string rather than a straight rule.
 */
function curveOf(a: Anchor, b: Anchor) {
  const span = Math.abs(b.x - a.x);
  const bend = Math.max(14, span / 2);
  // A soft arch: the thread leaves and meets each card flat-on, then bows
  // upward so it reads as slack string rather than a straight rule.
  const bow = Math.min(26, Math.max(9, span * 0.22));
  return {
    p0: a,
    p1: { x: a.x + bend, y: a.y - bow },
    p2: { x: b.x - bend, y: b.y - bow },
    p3: b,
  };
}

function pathOf(a: Anchor, b: Anchor) {
  const { p0, p1, p2, p3 } = curveOf(a, b);
  return `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`;
}

/** Points along the curve, used to fly a spark from one card to the other. */
function samplesOf(a: Anchor, b: Anchor, steps = 16) {
  const { p0, p1, p2, p3 } = curveOf(a, b);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    const u = 1 - t;
    xs.push(u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x);
    ys.push(u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y);
  }
  return { xs, ys };
}

function ColumnLabel({ children, meta }: { children: string; meta: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
      <span className="text-[11px] font-semibold text-muted">{children}</span>
      <span className="text-[10.5px] tabular-nums text-muted/70">{meta}</span>
    </div>
  );
}

export function MatchBoard({
  question,
  answer,
  onChange,
}: {
  question: MatchQuestion;
  answer: unknown;
  onChange: (value: Record<string, string>) => void;
}) {
  const chosen = (answer as Record<string, string> | undefined) ?? {};

  const options = useMemo(
    () =>
      shuffle(
        [...question.pairs.map((pair) => pair.right), ...(question.distractors ?? [])],
        hash(question.id),
      ),
    [question],
  );

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const leftDotRefs = useRef<(HTMLElement | null)[]>([]);
  const rightCardRefs = useRef<(HTMLElement | null)[]>([]);
  const rightDotRefs = useRef<(HTMLElement | null)[]>([]);
  const draggedRef = useRef(false);

  const [anchors, setAnchors] = useState<{ left: Anchor[]; right: Anchor[] }>({
    left: [],
    right: [],
  });
  const [drag, setDrag] = useState<{ from: number; x: number; y: number } | null>(null);
  const [armed, setArmed] = useState<number | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [spark, setSpark] = useState<{ left: number; right: number; key: number } | null>(null);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const base = wrap.getBoundingClientRect();
    const pick = (element: HTMLElement | null): Anchor => {
      if (!element) return { x: 0, y: 0 };
      const rect = element.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - base.left,
        y: rect.top + rect.height / 2 - base.top,
      };
    };
    const next = {
      left: leftDotRefs.current.map(pick),
      right: rightDotRefs.current.map(pick),
    };
    setAnchors((prev) => {
      const same =
        prev.left.length === next.left.length &&
        prev.right.length === next.right.length &&
        prev.left.every(
          (point, index) => point.x === next.left[index]?.x && point.y === next.left[index]?.y,
        ) &&
        prev.right.every(
          (point, index) => point.x === next.right[index]?.x && point.y === next.right[index]?.y,
        );
      return same ? prev : next;
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, question.id, options]);

  useEffect(() => {
    if (!spark) return;
    const timer = window.setTimeout(() => setSpark(null), 700);
    return () => window.clearTimeout(timer);
  }, [spark]);

  const link = useCallback(
    (leftIndex: number, right: string) => {
      const rightIndex = options.indexOf(right);
      if (chosen[String(leftIndex)] === right) {
        const next = { ...chosen };
        delete next[String(leftIndex)];
        onChange(next);
        setSpark(null);
        return;
      }
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(chosen)) {
        if (value !== right && key !== String(leftIndex)) next[key] = value;
      }
      next[String(leftIndex)] = right;
      onChange(next);
      setSpark({ left: leftIndex, right: rightIndex, key: Date.now() });
    },
    [chosen, onChange, options],
  );

  const unlink = (leftIndex: number) => {
    const next = { ...chosen };
    delete next[String(leftIndex)];
    onChange(next);
    setSpark(null);
  };

  const targetAt = (clientX: number, clientY: number) => {
    for (let index = 0; index < rightCardRefs.current.length; index += 1) {
      const element = rightCardRefs.current[index];
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      if (
        clientX >= rect.left - 12 &&
        clientX <= rect.right + 12 &&
        clientY >= rect.top - 12 &&
        clientY <= rect.bottom + 12
      ) {
        return index;
      }
    }
    return null;
  };

  const localPoint = (clientX: number, clientY: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return { x: 0, y: 0 };
    const base = wrap.getBoundingClientRect();
    return { x: clientX - base.left, y: clientY - base.top };
  };

  const startDrag = (index: number, event: React.PointerEvent<HTMLElement>) => {
    event.preventDefault();
    draggedRef.current = false;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic or already-released pointers cannot be captured; the drag
      // still works through the normal event flow.
    }
    const point = localPoint(event.clientX, event.clientY);
    setDrag({ from: index, ...point });
    setArmed(null);
  };

  const moveDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!drag) return;
    draggedRef.current = true;
    const point = localPoint(event.clientX, event.clientY);
    setDrag({ from: drag.from, ...point });
    setHot(targetAt(event.clientX, event.clientY));
  };

  const endDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!drag) return;
    const target = targetAt(event.clientX, event.clientY);
    if (target !== null) link(drag.from, options[target]);
    setDrag(null);
    setHot(null);
  };

  const links = Object.entries(chosen).flatMap(([key, right]) => {
    const leftIndex = Number(key);
    const rightIndex = options.indexOf(right);
    const a = anchors.left[leftIndex];
    const b = anchors.right[rightIndex];
    if (!a || !b || rightIndex < 0) return [];
    return [{ leftIndex, rightIndex, right, a, b }];
  });

  const linked = Object.keys(chosen).length;
  const ghostFrom = drag ? anchors.left[drag.from] : undefined;
  const ghostTo = drag
    ? hot !== null
      ? anchors.right[hot]
      : { x: drag.x, y: drag.y }
    : undefined;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] leading-snug text-muted">
          {armed !== null
            ? "Теперь нажмите на ответ, который ему подходит."
            : "Потяните точку и проведите линию к подходящему ответу."}
        </p>
        {linked > 0 && (
          <button
            type="button"
            onClick={() => {
              onChange({});
              setArmed(null);
              setSpark(null);
            }}
            className="shrink-0 rounded-full px-2 py-1 text-[11.5px] font-semibold text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            Очистить всё
          </button>
        )}
      </div>

      <div ref={wrapRef} className="group/board relative">
        <div className="grid grid-cols-2 items-start gap-x-7 sm:gap-x-14 lg:gap-x-20">
          <div>
            <ColumnLabel meta={`Связано: ${linked}`}>{`Группа A · ${question.pairs.length}`}</ColumnLabel>
            <ul className="flex flex-col gap-2.5">
              {question.pairs.map((pair, index) => {
                const selected = chosen[String(index)];
                const live = armed === index || drag?.from === index;
                const pop = spark?.left === index;
                return (
                  <motion.li
                    key={pair.left}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.32, delay: index * 0.035, ease: [0.22, 0.9, 0.3, 1] }}
                    className={cn(
                      "relative rounded-[13px] border bg-white/70 py-2.5 pl-3 pr-2",
                      "flex items-center gap-2",
                      "transition-colors duration-200",
                      live ? "border-brand/60 bg-brand/10" : "border-ink/10",
                      selected && !live && "border-brand/35 bg-brand/5",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-200",
                        selected || live ? "bg-brand" : "bg-ink/15",
                      )}
                    />
                    <p className="min-w-0 flex-1 text-[12px] font-medium leading-[1.4] text-ink sm:text-[12.5px]">
                      {pair.left}
                    </p>
                    <motion.button
                      type="button"
                      ref={(element) => {
                        leftDotRefs.current[index] = element;
                      }}
                      animate={pop ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      aria-label={`Соединить «${pair.left}»`}
                      aria-pressed={live}
                      onClick={() => {
                        if (draggedRef.current) {
                          draggedRef.current = false;
                          return;
                        }
                        setArmed((prev) => (prev === index ? null : index));
                      }}
                      onPointerDown={(event) => startDrag(index, event)}
                      onPointerMove={moveDrag}
                      onPointerUp={(event) => {
                        endDrag(event);
                        draggedRef.current = false;
                      }}
                      onPointerCancel={() => {
                        setDrag(null);
                        setHot(null);
                      }}
                      className={cn(
                        "-mr-3 grid h-7 w-7 shrink-0 touch-none place-items-center rounded-full",
                        "border transition-colors duration-150",
                        live
                          ? "border-brand bg-brand"
                          : selected
                            ? "border-brand/50 bg-brand/15"
                            : "border-ink/20 bg-white hover:border-brand hover:bg-brand/15",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full transition-colors duration-150",
                          live ? "bg-white" : selected ? "bg-brand" : "bg-ink/30",
                        )}
                      />
                    </motion.button>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          <div>
            <ColumnLabel meta={`Вариантов: ${options.length}`}>{`Группа B · ${options.length}`}</ColumnLabel>
            <ul className="flex flex-col gap-2.5">
              {options.map((option, index) => {
                const taken = Object.values(chosen).includes(option);
                const isHot = hot === index;
                return (
                  <motion.li
                    key={option}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.32, delay: index * 0.035, ease: [0.22, 0.9, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      ref={(element) => {
                        rightCardRefs.current[index] = element;
                      }}
                      onClick={() => {
                        if (armed === null) return;
                        link(armed, option);
                        setArmed(null);
                      }}
                      onPointerEnter={() => {
                        if (armed === null) return;
                        setHot(index);
                      }}
                      onPointerLeave={() => {
                        if (armed !== null) setHot((prev) => (prev === index ? null : prev));
                      }}
                      onFocus={() => {
                        if (armed !== null) setHot(index);
                      }}
                      onBlur={() => setHot((prev) => (prev === index ? null : prev))}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-[13px] border py-2.5 pl-2 pr-3.5 text-left",
                        "transition-colors duration-150",
                        isHot
                          ? "border-brand bg-brand/14"
                          : taken
                            ? "border-brand/30 bg-brand/6"
                            : "border-ink/10 bg-white/70 hover:border-ink/25",
                      )}
                    >
                      <span
                        ref={(element) => {
                          rightDotRefs.current[index] = element;
                        }}
                        aria-hidden
                        className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors duration-150",
                          taken || isHot ? "border-brand/60 bg-brand/20" : "border-ink/20 bg-white",
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full transition-colors duration-150",
                            taken || isHot ? "bg-brand" : "bg-ink/30",
                          )}
                        />
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-[12px] leading-[1.4] sm:text-[12.5px]",
                          taken ? "font-semibold text-ink" : "text-ink/85",
                        )}
                      >
                        {option}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </div>

        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <AnimatePresence initial={false}>
            {links.map(({ leftIndex, a, b }) => {
              const d = pathOf(a, b);
              return (
                <motion.g
                  key={`link-${leftIndex}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={BRAND}
                    strokeWidth={9}
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.075 }}
                    transition={{ duration: 0.35, delay: 0.18 }}
                  />
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={BRAND}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.5 }}
                    animate={{ pathLength: 1, opacity: 0.9 }}
                    transition={{ duration: 0.46, ease: [0.22, 0.9, 0.3, 1] }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={12}
                    className="pointer-events-auto cursor-pointer"
                    onClick={() => unlink(leftIndex)}
                  />
                </motion.g>
              );
            })}
          </AnimatePresence>

          {drag && ghostFrom && ghostTo && (
            <path
              d={pathOf(ghostFrom, ghostTo)}
              fill="none"
              stroke={BRAND}
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeDasharray="5 6"
              opacity={0.5}
            />
          )}
        </svg>

        {/* a small × at the crown of each thread, so one link can be undone */}
        {links.map(({ leftIndex, a, b }) => {
          const { p0, p1, p2, p3 } = curveOf(a, b);
          const t = 0.5;
          const u = 1 - t;
          const x =
            u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
          const y =
            u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
          return (
            <motion.button
              key={`unlink-${leftIndex}`}
              type="button"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.2, delay: 0.24 }}
              onClick={() => unlink(leftIndex)}
              aria-label={`Удалить связь ${leftIndex + 1}`}
              className={cn(
                "absolute z-10 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center",
                "rounded-full border border-brand/40 bg-[#FDF6F2] text-[10px] leading-none text-brand",
                "opacity-0 shadow-sm transition-opacity duration-150",
                "hover:border-brand hover:bg-brand hover:text-white",
                "group-hover/board:opacity-100 focus-visible:opacity-100",
              )}
              style={{ left: x, top: y }}
            >
              ×
            </motion.button>
          );
        })}

        {/* end ripples + the spark that runs across a freshly drawn thread */}
        <AnimatePresence>
          {spark && anchors.left[spark.left] && anchors.right[spark.right] && (
            <motion.div
              key={`spark-${spark.key}`}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0"
            >
              {[anchors.left[spark.left], anchors.right[spark.right]].map((point, side) => (
                <motion.span
                  key={side}
                  className="absolute h-7 w-7 rounded-full border border-brand"
                  style={{ marginLeft: -14, marginTop: -14 }}
                  initial={{ x: point.x, y: point.y, scale: 0.4, opacity: 0.75 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              ))}
              <motion.span
                className="absolute h-2 w-2 rounded-full bg-brand"
                style={{ marginLeft: -4, marginTop: -4 }}
                initial={{ x: samplesOf(anchors.left[spark.left], anchors.right[spark.right]).xs[0], y: samplesOf(anchors.left[spark.left], anchors.right[spark.right]).ys[0], opacity: 0 }}
                animate={{
                  x: samplesOf(anchors.left[spark.left], anchors.right[spark.right]).xs,
                  y: samplesOf(anchors.left[spark.left], anchors.right[spark.right]).ys,
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: 0.62, ease: [0.4, 0, 0.6, 1] }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
