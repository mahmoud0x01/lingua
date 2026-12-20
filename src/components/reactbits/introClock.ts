/**
 * The page-load intro clock.
 *
 * Every animated block on the dashboard reads its delay from this one epoch:
 * `main.tsx` calls `primeIntro()` before the first render, so t=0 is pre-paint
 * and a slow first paint pushes the whole sequence later instead of dropping
 * frames out of the middle of it.
 *
 * This lives outside `TypeText.tsx` so that file exports components only, which
 * is what React fast refresh needs to reload it without a full remount.
 */

/**
 * The one knob for intro pacing.
 *
 * Every delay on the dashboard is authored in single-speed seconds (the numbers
 * the reference timings were measured at). This multiplier stretches all of them
 * together, so the *shape* of the sequence — card 2 starting 0.2s after card 1,
 * a value arriving a beat after its label, rows cascading 0.03s apart — is
 * preserved exactly at any speed. Retuning the intro means changing this number
 * and nothing else.
 *
 * 1.0 is the original 1.3s wave. The value is also published to CSS as
 * `--intro-tempo` (index.css), which stretches the two keyframe durations to
 * match, so glyphs and cards fade at the same rate at every tempo.
 */
export const INTRO_TEMPO = 1.4;

/** Base per-glyph stagger, for authoring time expressions outside TypeText. */
export const CHAR_DELAY = 0.028;

/**
 * Seconds after the shared epoch at which the *first* section of the page has
 * landed, in base seconds. Rows 2 and 3 of the dashboard start here.
 */
export const INTRO_END = 1.3;

/** Hard stop, so a node that never retires cannot hold the counters forever. */
const SETTLE_DEADLINE_MS = 6000;

let epoch: number | null = null;
let playedOnce = false;

/**
 * Live animations that have not finished yet, grouped by the wave they belong
 * to. `useIntroSettled` waits for the group it was given to drain, so "the wave
 * is over" is observed rather than predicted. Scoping matters: the stat cards
 * are the wave that gates the counters, and waiting for every footnote on the
 * page as well would delay the numbers by seconds.
 */
const liveWaves = new Map<string, Set<symbol>>();

/** Set from main.tsx before the first render so t=0 is pre-paint. */
export function primeIntro(now = Date.now()): void {
  if (epoch === null) epoch = now;
}

export function startEpoch(): number {
  if (epoch === null) epoch = Date.now();
  return epoch;
}

/**
 * Seconds since the intro epoch, read at call time. Components capture this once
 * in a state initializer so their schedule shifts by however long the page has
 * already been alive instead of replaying from zero.
 */
export function introElapsed(): number {
  return (Date.now() - startEpoch()) / 1000;
}

/**
 * True only for the first mount of a page load. The flag is claimed inside the
 * state initializer, so a later mount (client-side navigation) renders instantly.
 */
export function claimIntro(): boolean {
  startEpoch();
  if (playedOnce) return false;
  playedOnce = true;
  return true;
}

export function pendingWaves(scope: string): number {
  return liveWaves.get(scope)?.size ?? 0;
}

export function joinWave(scope: string): symbol {
  const ticket = Symbol("wave");
  const group = liveWaves.get(scope) ?? new Set<symbol>();
  group.add(ticket);
  liveWaves.set(scope, group);
  return ticket;
}

export function leaveWave(scope: string, ticket: symbol): void {
  const group = liveWaves.get(scope);
  if (!group) return;
  group.delete(ticket);
  if (group.size === 0) liveWaves.delete(scope);
}

/**
 * Register a non-text element (an orbit of ticks, a ring sweep) as part of a
 * wave, so `useIntroSettled(play, scope)` waits for it too. Without this the
 * counters would start while the circles were still filling.
 */
export function joinWaveFor(scope: string, endBaseSeconds: number, elapsed: number): () => void {
  const ticket = joinWave(scope);
  const ms = Math.max(0, endBaseSeconds * INTRO_TEMPO - elapsed) * 1000 + 40;
  const timer = window.setTimeout(() => leaveWave(scope, ticket), ms);
  return () => {
    window.clearTimeout(timer);
    leaveWave(scope, ticket);
  };
}

/** True once `scope` has no live animations left, or the hard stop has passed. */
export function waveDrained(scope: string): boolean {
  return pendingWaves(scope) === 0;
}

/**
 * Poll a wave until it drains and then notify once. Used as the subscribe half
 * of `useSyncExternalStore` in `useIntroSettled`, so the hook reads "is the wave
 * over?" as derived state instead of calling `setState` inside an effect (which
 * forces a second render pass on every check).
 */
export function subscribeWave(scope: string, notify: () => void): () => void {
  const deadline = Date.now() + SETTLE_DEADLINE_MS;
  const timer = window.setInterval(() => {
    if (pendingWaves(scope) === 0 || Date.now() > deadline) {
      window.clearInterval(timer);
      notify();
    }
  }, 80);
  return () => window.clearInterval(timer);
}

export { SETTLE_DEADLINE_MS };
