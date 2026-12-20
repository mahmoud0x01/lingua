import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactElement,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  INTRO_TEMPO,
  claimIntro,
  introElapsed,
  joinWave,
  leaveWave,
  subscribeWave,
  waveDrained,
} from "@/components/reactbits/introClock";

/**
 * Page-load "type-on" text: each glyph enters at 38% opacity and resolves to
 * full, on a fixed baseline. Only opacity changes — no transform, no tracking,
 * no y bounce.
 *
 * Everything runs on the document timeline through CSS keyframes, and every
 * delay is measured from one epoch set before first paint. That matters here:
 * the dashboard animates ~600 glyphs, and a JS clock (Motion/GSAP) has to be
 * re-ticked per frame for each of them, which visibly stalls mid-sentence.
 * A CSS delay is resolved by the compositor, so slow paint delays the glyph
 * instead of stranding it at 38%.
 *
 * Two rules keep the cost temporary rather than permanent:
 *  - `fill-mode: forwards`, never `both`. A filled animation keeps its own
 *    composited layer alive for the life of the page, so a 596-glyph dashboard
 *    held ~600 layers and stuttered while scrolling long after the intro ended.
 *  - once the last glyph of a string has landed, the animation and the
 *    `.type-glyph` class are dropped, returning it to a plain inline text node.
 */

export type TypeTextTag =
  | "span"
  | "h2"
  | "h3"
  | "p"
  | "div"
  | "td"
  | "th"
  | "dt"
  | "dd"
  | "li"
  | "a";

type TypeTextProps = {
  text: string;
  className?: string;
  /** element to render, defaults to "span" */
  as?: TypeTextTag;
  /** seconds before the first glyph */
  start?: number;
  /** per-glyph stagger, default 0.028 */
  charDelay?: number;
  /** extra delay added after each space */
  wordDelay?: number;
  /** show the trailing caret while typing, default false */
  caret?: boolean;
  /** play the intro; when false the text renders instantly */
  play?: boolean;
  /**
   * Which wave this string belongs to. `useIntroSettled` waits for one named
   * wave to drain, so a counter can start when the cards are done rather than
   * when every last footnote on the page is done. Defaults to "page".
   */
  wave?: string;
};

/** Characters per animated unit before we fall back to whole words. */
const PER_CHAR_LIMIT = 24;
/** Glyph reveal duration, in base seconds (the CSS multiplies by INTRO_TEMPO). */
const GLYPH_DURATION = 0.09;
/** Longest a string may hold the intro open before it settles instantly. */
const SETTLE_WINDOW = 1.2;

export function useIntroPlayed(): boolean {
  const [active] = useState(claimIntro);
  return active;
}

/**
 * True once the type-on wave has finished (or immediately, when the wave is
 * not playing on this load). Numbers, arcs and rings start here.
 *
 * Completion is measured, not scheduled. Every TypeText instance still holding
 * a live animation registers itself; while any remain, the observer keeps
 * polling and `settled` stays false. That means the counters can never start
 * while something is still typing, no matter how a page's timings change, and
 * an empty or reduced-motion page settles on the first check instead of waiting
 * out a constant.
 */
export function useIntroSettled(play: boolean, scope = "page"): boolean {
  const reduce = useReducedMotion();
  const shouldWait = play && !reduce;

  const subscribe = useCallback(
    (notify: () => void) => (shouldWait ? subscribeWave(scope, notify) : () => {}),
    [shouldWait, scope],
  );

  // `false` while the wave is still moving, `true` once it has drained. Reading
  // it as an external store means the hook derives its answer from the registry
  // rather than pushing it in from an effect, which also removes the extra
  // render pass a `setState` inside `useEffect` costs on every poll.
  const drained = useSyncExternalStore(
    subscribe,
    () => !shouldWait || waveDrained(scope),
    () => true,
  );

  // A later mount (client-side navigation) never owned the wave: settled now.
  return drained || !play;
}

export function TypeText({
  text,
  className,
  as = "span",
  start = 0,
  charDelay = 0.028,
  wordDelay = 0.028,
  caret = false,
  play = true,
  wave = "page",
}: TypeTextProps): ReactElement {
  const Tag = as as "span";
  const root = useRef<HTMLElement | null>(null);

  // Captured once per mount, so the schedule below shifts by how long the page
  // has already been alive instead of replaying from zero.
  const [elapsed] = useState(() => introElapsed());

  // `start` is authored in base seconds; this is when it lands for real.
  const startAt = start * INTRO_TEMPO;

  // A string mounted after the intro has already run — a late remount, a tab
  // restored from the background — has no animation left to play, so it shows
  // settled text rather than parking at 38% opacity.
  const active = play && elapsed < startAt + SETTLE_WINDOW;

  const perChar = text.length <= PER_CHAR_LIMIT;
  const units = perChar ? Array.from(text) : (text.match(/\S+\s*|\s+/g) ?? [text]);

  const delays: number[] = [];
  let spaces = 0;
  for (let i = 0; i < units.length; i += 1) {
    delays.push(start + i * charDelay + spaces * wordDelay);
    for (const char of units[i]) if (char === " ") spaces += 1;
  }
  if (delays.length === 0) delays.push(start);

  // Base seconds scaled to real seconds, minus however long the page has been
  // alive — so a slow paint shifts the whole sequence instead of clipping it.
  const toDelay = (delay: number) => Math.max(0, delay * INTRO_TEMPO - elapsed);
  const caretDelay = toDelay(delays[delays.length - 1] + GLYPH_DURATION + 0.04);

  // Register this string as part of the live wave while it still has glyphs to
  // reveal. `useIntroSettled` waits for this set to drain, so the numbers start
  // when the text is actually done rather than at a guessed constant.
  useLayoutEffect(() => {
    if (!active) return undefined;
    const ticket = joinWave(wave);
    const host = root.current;
    const nodes = host ? Array.from(host.querySelectorAll<HTMLElement>(".type-glyph")) : [];
    const done = () => leaveWave(wave, ticket);

    let lastAt = 0;
    for (const node of nodes) {
      lastAt = Math.max(lastAt, (parseFloat(node.style.animationDelay) || 0) * 1000);
    }
    const timer = window.setTimeout(done, lastAt + GLYPH_DURATION * INTRO_TEMPO * 1000 + 60);

    return () => {
      window.clearTimeout(timer);
      done();
    };
  }, [active, text, start, elapsed, wave]);

  // Retire each glyph the frame after it lands. Without this the browser keeps
  // a finished animation (and its layer) attached for the page's lifetime.
  useLayoutEffect(() => {
    if (!active) return undefined;
    const host = root.current;
    if (!host) return undefined;
    const nodes = Array.from(host.querySelectorAll<HTMLElement>(".type-glyph"));
    if (nodes.length === 0) return undefined;

    const timers: number[] = [];
    let cancelled = false;
    for (const node of nodes) {
      const delay = (parseFloat(node.style.animationDelay) || 0) + GLYPH_DURATION;
      timers.push(
        window.setTimeout(
          () => {
            if (cancelled) return;
            node.style.animationName = "none";
            node.style.animationDelay = "";
            node.style.willChange = "auto";
            node.classList.remove("type-glyph");
            node.dataset.settled = "";
          },
          delay * 1000 + 24,
        ),
      );
    }
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [active, text, start]);

  if (!active) {
    return <Tag className={className}>{text}</Tag>;
  }

  // While the wave plays, the aria-hidden glyph spans carry the visible text and
  // the sr-only copy carries the same string for assistive tech — never both.
  return (
    <Tag ref={root as never} className={className}>
      <span aria-hidden="true" className="inline">
        {units.map((unit, index) => (
          <span
            key={index}
            className="type-glyph inline-block"
            style={
              {
                whiteSpace: "pre",
                animationDelay: `${toDelay(delays[index]).toFixed(3)}s`,
              } as CSSProperties
            }
          >
            {unit}
          </span>
        ))}
        {caret && (
          <span
            aria-hidden="true"
            className="type-caret"
            style={{ animationDelay: `${caretDelay.toFixed(3)}s` }}
          />
        )}
      </span>
      <span className="sr-only">{text}</span>
    </Tag>
  );
}

export default TypeText;
