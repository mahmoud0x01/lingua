/**
 * The exam's public surface.
 *
 * The question bank lives in `./bank`, one file per section, and a paper is
 * assembled by `drawPaper`. These exports exist so callers do not need to know
 * which pool a section sits in — and so a section can grow without every caller
 * changing.
 */
import { GRAMMAR_POOL } from "./bank/grammar";
import { LISTENING_POOL, LISTEN_TRACKS } from "./bank/listening";
import { MATCHING_POOL } from "./bank/matching";
import { MISTAKE_POOL } from "./bank/mistake";
import { PICTURE_POOL } from "./bank/picture";
import { SENTENCE_POOL } from "./bank/sentence";
import { VOCABULARY_POOL } from "./bank/vocabulary";
import type { ListenTrack } from "./types";

export { LISTENING_POOL, LISTEN_TRACKS } from "./bank/listening";
export { SPEAKING_PROMPTS } from "./bank/speaking";
export type { SpeakingPrompt } from "./bank/speaking";
export { drawPaper } from "./paper";
export type { ExamPaper } from "./paper";

/**
 * Whole pools, in presentation order.
 *
 * These are the *banks*, not a paper: `drawPaper` selects from them. Anything
 * that needs a fixed paper should call `drawPaper` instead, or it will show a
 * candidate more questions than an attempt actually contains.
 */
export const GRAMMAR = GRAMMAR_POOL;
export const VOCABULARY = VOCABULARY_POOL;
export const SENTENCE = SENTENCE_POOL;
export const MISTAKES = MISTAKE_POOL;
export const MATCHING = MATCHING_POOL;
export const PICTURE = PICTURE_POOL;
export const LISTENING = LISTENING_POOL;

/** Every pool item, for tests and coverage checks. */
export const FULL_BANK = [
  ...GRAMMAR_POOL,
  ...VOCABULARY_POOL,
  ...SENTENCE_POOL,
  ...MISTAKE_POOL,
  ...MATCHING_POOL,
  ...PICTURE_POOL,
  ...LISTENING_POOL,
];

/** Counts, for anything that describes the exam without drawing a paper. */
export const BANK_COUNTS = Object.fromEntries(
  (
    [
      ["grammar", GRAMMAR_POOL],
      ["vocabulary", VOCABULARY_POOL],
      ["sentence", SENTENCE_POOL],
      ["mistake", MISTAKE_POOL],
      ["matching", MATCHING_POOL],
      ["picture", PICTURE_POOL],
      ["listening", LISTENING_POOL],
    ] as const
  ).map(([id, pool]) => [id, pool.length]),
) as Record<string, number>;

/** Recordings, by id. */
export function trackById(id: string): ListenTrack | undefined {
  return LISTEN_TRACKS.find((track) => track.id === id);
}
