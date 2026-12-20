import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import IntroRise from "@/components/reactbits/IntroRise";
import TypeText from "@/components/reactbits/TypeText";
import { INTRO_TEMPO, introElapsed, joinWaveFor } from "@/components/reactbits/introClock";

/**
 * The four "Key numbers" cards, redrawn as the thing each one measures:
 *
 *  - earnings      → a coin, with the previous period as a dashed outline
 *  - active students → a ring of seats, one per place the studio has
 *  - hours taught  → a clock bezel, one tick per hour in the target
 *  - materials     → a fan of book spines, one per material on file
 *
 * The stage is a square CSS container, so every dimension below is expressed in
 * `cqw` and the whole ring scales with the column instead of being re-tuned per
 * breakpoint. Orbit children are positioned with `rotate()` + `translateY()` on
 * a centred box, which keeps them on a true circle at any size.
 *
 * Animation budget: the intro sequences at most 124 short opacity/scale
 * animations (96 ticks, 10 seats, 18 spines), each `backwards` so it holds its
 * first frame while it waits and releases its layer when it ends. One timer per
 * stage strips them afterwards, so a settled dashboard animates nothing. No
 * per-frame JavaScript runs here: the counts are the only tweened values and
 * they start when the page-load wave is over.
 */

export type OrbitKind = "coin" | "seats" | "clock" | "books";

type OrbitStatProps = {
  kind: OrbitKind;
  /** accent colour for the ring, book spines, coin face */
  accent: string;
  label: string;
  /** the number itself, already formatted (a CountUp element) */
  value: ReactNode;
  /** denominator shown small after the number, e.g. "/10" */
  cap?: string;
  /** filled items in the ring; ignored for the coin */
  on?: number;
  /** total items in the ring; ignored for the coin */
  count?: number;
  /** base seconds (tempo 1) at which this card enters */
  start: number;
  /** play the page-load intro */
  play: boolean;
  trendDir: "up" | "down" | "flat";
  trendText: string;
  /** base seconds, defaults to a beat after `start` */
  trendStart?: number;
  title?: string;
};

const BOOK_HEIGHTS = [11, 8, 13, 10, 7, 12, 9, 14, 8, 11, 13, 9, 10, 7, 12, 8, 14, 10];

const PERSON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8.5" r="3.6" />
    <path d="M4.8 20c.6-3.7 3.4-5.6 7.2-5.6s6.6 1.9 7.2 5.6z" />
  </svg>
);

/** How long each kind's items take to sweep the ring, in base seconds. */
function sweep(kind: OrbitKind, count: number): { step: number; span: number } {
  const step = kind === "clock" ? 0.006 : kind === "seats" ? 0.05 : 0.03;
  return { step, span: Math.min(0.9, count * step) };
}

export default function OrbitStat({
  kind,
  accent,
  label,
  value,
  cap,
  on = 0,
  count = 0,
  start,
  play,
  trendDir,
  trendText,
  trendStart,
  title,
}: OrbitStatProps): ReactElement {
  const stage = useRef<HTMLDivElement | null>(null);
  const [elapsed] = useState(introElapsed);

  const filled = Math.max(0, Math.min(on, count));
  // The ring starts a beat after the card lands, so the card is drawn before it
  // fills — the sequence reads "here is the card, here is what it counts".
  const sweepStart = start + 0.16;
  const { step } = sweep(kind, count);
  const endBase = sweepStart + Math.max(0, count) * step + 0.42;
  const toDelay = (base: number) => Math.max(0, base * INTRO_TEMPO - elapsed);

  // One timer for the whole stage rather than 124: after the last item lands,
  // every item drops its animation and returns to a plain static element.
  // One timer for the whole stage rather than 124: after the last item lands,
  // every item drops its animation and returns to a plain static element.
  useLayoutEffect(() => {
    if (!play) return undefined;
    const host = stage.current;
    if (!host) return undefined;
    const nodes = Array.from(host.querySelectorAll<HTMLElement>(".orbit-pop"));
    if (nodes.length === 0) return undefined;
    const timer = window.setTimeout(() => {
      for (const node of nodes) {
        node.style.animationName = "none";
        node.style.animationDelay = "";
        node.classList.remove("orbit-pop");
      }
    }, toDelay(endBase) * 1000 + 40);
    return () => window.clearTimeout(timer);
  });

  // The ring is part of the cards wave: the counters wait for it to finish
  // filling, not just for the labels to finish typing.
  useLayoutEffect(() => (play ? joinWaveFor("cards", endBase, elapsed) : undefined), [play, endBase, elapsed]);

  const items: ReactNode[] = [];

  if (kind === "seats") {
    for (let i = 0; i < count; i += 1) {
      const isOn = i < filled;
      items.push(
        <span
          key={i}
          className="orbit-item"
          style={{ "--a": `${(i * 360) / count}deg`, "--r": "43.3cqw", "--w": "13.5cqw", "--h": "13.5cqw" } as CSSProperties}
        >
          <span
            className={`seat ${isOn ? "on" : "off"} orbit-pop`}
            style={{ "--d": `${toDelay(sweepStart + i * step).toFixed(3)}s` } as CSSProperties}
          >
            {isOn && PERSON}
          </span>
        </span>,
      );
    }
  }

  if (kind === "clock") {
    for (let i = 0; i < count; i += 1) {
      const isNow = i === filled - 1 && filled > 0;
      items.push(
        <span
          key={i}
          className="orbit-item"
          style={
            {
              "--a": `${(i * 360) / count}deg`,
              "--r": isNow ? "41cqw" : "43cqw",
              "--w": isNow ? "1.3cqw" : "0.85cqw",
              "--h": isNow ? "10.5cqw" : "6cqw",
            } as CSSProperties
          }
        >
          <span
            className={`tick ${i < filled ? "on" : ""} ${isNow ? "now" : ""} orbit-pop`}
            style={{ "--d": `${toDelay(sweepStart + i * step).toFixed(3)}s` } as CSSProperties}
          />
        </span>,
      );
    }
  }

  if (kind === "books") {
    for (let i = 0; i < count; i += 1) {
      const height = BOOK_HEIGHTS[i % BOOK_HEIGHTS.length];
      const isOn = i < filled;
      items.push(
        <span
          key={i}
          className="orbit-item"
          style={
            {
              "--a": `${(i * 360) / count}deg`,
              "--r": `calc(35cqw + ${height}cqw / 2)`,
              "--w": "8cqw",
              "--h": `${height}cqw`,
            } as CSSProperties
          }
        >
          <span
            className={["book", isOn ? "on" : "off", isOn && i % 2 ? "alt" : "", "orbit-pop"].filter(Boolean).join(" ")}
            style={{ "--d": `${toDelay(sweepStart + i * step).toFixed(3)}s` } as CSSProperties}
          />
        </span>,
      );
    }
  }

  const TrendArrow = trendDir === "up" ? ArrowUpRight : trendDir === "down" ? ArrowDownRight : Minus;
  const trendColor = trendDir === "up" ? "#1a932e" : trendDir === "down" ? "#ee201c" : "#797979";
  const trendAt = trendStart ?? start + Math.min(0.5, label.length * 0.028) + 0.2;

  const core = (
    <>
      <span className="stat-label">
        <TypeText text={label} start={start + 0.02} play={play} wave="cards" />
      </span>
      <span className="stat-num">
        {value}
        {cap && <small>{cap}</small>}
      </span>
    </>
  );

  return (
    <div className="stat" style={{ "--c": accent } as CSSProperties} title={title}>
      <div ref={stage} className={`stage stage-${kind}`}>
        {kind === "coin" ? (
          <>
            {/* Previous period, as an outline the coin sits inside. Purely a
                frame — the actual comparison is in the trend line below, so the
                geometry never claims a ratio it does not encode. */}
            <span className="ghost orbit-pop" style={{ "--d": `${toDelay(sweepStart).toFixed(3)}s` } as CSSProperties} />
            <span className="coin">
              <span className="rim orbit-pop" style={{ "--d": `${toDelay(sweepStart).toFixed(3)}s` } as CSSProperties} />
              <span className="face">
                <span className="face-inner">{core}</span>
              </span>
            </span>
          </>
        ) : (
          <>
            {kind === "clock" && <span className="back" />}
            {items}
            <span className={`core core-${kind}`}>{core}</span>
          </>
        )}
      </div>

      <IntroRise distance={6} duration={0.24} delay={trendAt - 0.06} play={play}>
        <div className="trend" style={{ color: trendColor }}>
          <span className="arrow">
            <TrendArrow aria-hidden="true" />
          </span>
          <span className="trend-text">
            <TypeText text={trendText} start={trendAt} play={play} />
          </span>
        </div>
      </IntroRise>
    </div>
  );
}
