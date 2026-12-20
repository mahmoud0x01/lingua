import type { CEFRLevel } from "@/types";
import { GRAMMAR_POOL } from "./bank/grammar";
import { LISTENING_POOL, LISTEN_TRACKS } from "./bank/listening";
import { MATCHING_POOL } from "./bank/matching";
import { MISTAKE_POOL } from "./bank/mistake";
import { PICTURE_POOL } from "./bank/picture";
import { SENTENCE_POOL } from "./bank/sentence";
import { VOCABULARY_POOL } from "./bank/vocabulary";
import type { ExamQuestion, ExamSectionId, ListenQuestion, ListenTrack } from "./types";

/**
 * How a paper is assembled.
 *
 * The blueprint — not the bank — decides the difficulty of an attempt. Every
 * section declares a fixed list of slots, and each slot names the level it
 * tests. A repeated candidate therefore gets different questions in the same
 * shape, so two attempts can be compared honestly and the placement rule keeps
 * its footing. A bank that could hand out a paper made mostly of A2 items would
 * quietly make the exam easier, one candidate at a time.
 *
 * Slots also name a group, which is how the picture section guarantees no
 * drawing appears twice: all picture slots share one group and are drawn without
 * replacement.
 */
type Group = "picture";

interface Slot {
  section: ExamSectionId;
  level?: CEFRLevel;
  group?: Group;
}

const BLUEPRINT: Slot[] = [
  // grammar — one structure per item, widening as the ladder climbs
  { section: "grammar", level: "A1" },
  { section: "grammar", level: "A1" },
  { section: "grammar", level: "A2" },
  { section: "grammar", level: "A2" },
  { section: "grammar", level: "B1" },
  { section: "grammar", level: "B1" },
  { section: "grammar", level: "B2" },
  { section: "grammar", level: "C1" },
  { section: "grammar", level: "C2" },

  // vocabulary
  { section: "vocabulary", level: "A1" },
  { section: "vocabulary", level: "A2" },
  { section: "vocabulary", level: "A2" },
  { section: "vocabulary", level: "B1" },
  { section: "vocabulary", level: "B2" },
  { section: "vocabulary", level: "C1" },

  // complete the sentence
  { section: "sentence", level: "A2" },
  { section: "sentence", level: "B1" },
  { section: "sentence", level: "B1" },
  { section: "sentence", level: "B2" },
  { section: "sentence", level: "C1" },

  // find the mistake
  { section: "mistake", level: "A2" },
  { section: "mistake", level: "B1" },
  { section: "mistake", level: "B2" },
  { section: "mistake", level: "C1" },
  { section: "mistake", level: "C2" },

  // matching — one set, worth five points
  { section: "matching" },

  // picture — four drawings, never repeated inside a paper
  { section: "picture", level: "A1", group: "picture" },
  { section: "picture", level: "A1", group: "picture" },
  { section: "picture", level: "A2", group: "picture" },
  { section: "picture", level: "A2", group: "picture" },

  // listening — two recordings, three questions each (see below)
  { section: "listening", level: "A2" },
  { section: "listening", level: "B1" },
  { section: "listening", level: "B1" },
  { section: "listening", level: "A2" },
  { section: "listening", level: "B2" },
  { section: "listening", level: "B2" },
];

/** Recordings a paper uses, and how many questions each one carries. */
const TRACKS_PER_PAPER = 2;

const POOLS: Record<ExamSectionId, ExamQuestion[]> = {
  grammar: GRAMMAR_POOL,
  vocabulary: VOCABULARY_POOL,
  sentence: SENTENCE_POOL,
  mistake: MISTAKE_POOL,
  matching: MATCHING_POOL,
  picture: PICTURE_POOL,
  listening: LISTENING_POOL,
  speaking: [],
};

export interface ExamPaper {
  /** every item, in the order it is presented */
  questions: ExamQuestion[];
  /** the same items grouped by the section they belong to */
  bySection: Record<ExamSectionId, ExamQuestion[]>;
  /** the recordings this paper refers to */
  tracks: ListenTrack[];
  /** the numbers, for the intro screen */
  counts: { questions: number; tracks: number; minutes: number };
}

/** Deterministic PRNG so a seed always rebuilds the same paper. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

export function drawPaper(seed: number = Date.now()): ExamPaper {
  const random = rng(seed);
  const used = new Set<string>();
  const bySection = Object.fromEntries(
    Object.keys(POOLS).map((id) => [id, [] as ExamQuestion[]]),
  ) as Record<ExamSectionId, ExamQuestion[]>;

  const take = (section: ExamSectionId, level?: CEFRLevel): ExamQuestion | null => {
    const candidates = POOLS[section].filter(
      (q) => !used.has(q.id) && (!level || q.level === level),
    );
    if (candidates.length === 0) return null;
    // Pictures are drawn without replacement by id; the rest avoid repeats
    // within a paper simply because `used` is global.
    const chosen = pickOne(candidates, random);
    used.add(chosen.id);
    return chosen;
  };

  // Listening is chosen before the slots run, because a paper's listening
  // questions must all come from the recordings it actually plays.
  const trackPool = [...LISTEN_TRACKS];
  const tracks: ListenTrack[] = [];
  // Count first: `trackPool` shrinks as tracks are taken, so reading its length
  // inside the loop condition would stop after the first pick.
  const trackCount = Math.min(TRACKS_PER_PAPER, LISTEN_TRACKS.length);
  for (let i = 0; i < trackCount; i += 1) {
    const index = Math.floor(random() * trackPool.length);
    tracks.push(trackPool.splice(index, 1)[0]);
  }
  const listenPool = LISTENING_POOL.filter((q) => tracks.some((t) => t.id === q.track));
  const listenUsed = new Set<string>();

  const order: ExamSectionId[] = [
    "grammar",
    "vocabulary",
    "sentence",
    "mistake",
    "matching",
    "picture",
    "listening",
  ];

  // Spread the listening slots across the chosen recordings, so both are used
  // and each carries a comparable share of the marks.
  let listenSlot = 0;

  for (const slot of BLUEPRINT) {
    if (slot.section === "listening") {
      // Prefer the track whose turn it is, so both recordings carry a share of
      // the marks, but let the other track cover a level the first one lacks.
      // The level mix is the part that must not drift; which recording asks it
      // is not.
      const first = listenSlot % tracks.length;
      listenSlot += 1;
      const order = tracks.map((_, offset) => tracks[(first + offset) % tracks.length]);
      let chosen: ListenQuestion | undefined;
      for (const track of order) {
        if (!track) continue;
        const candidates = listenPool.filter(
          (q) =>
            q.track === track.id &&
            !listenUsed.has(q.id) &&
            (!slot.level || q.level === slot.level),
        );
        if (candidates.length > 0) {
          chosen = pickOne(candidates, random);
          break;
        }
      }
      if (chosen) {
        listenUsed.add(chosen.id);
        bySection.listening.push(chosen);
      }
      continue;
    }

    const picked = take(slot.section, slot.level);
    if (!picked) continue;

    // A picture already shown in this paper cannot come back with a different
    // id, or the candidate would name the same object twice.
    if (slot.group === "picture" && picked.kind === "picture") {
      const clash = bySection.picture.some(
        (q) => q.kind === "picture" && q.art === picked.art,
      );
      if (clash) {
        const alt = POOLS.picture.find(
          (q) =>
            !used.has(q.id) &&
            q.kind === "picture" &&
            q.art !== picked.art &&
            (!slot.level || q.level === slot.level) &&
            !bySection.picture.some((p) => p.kind === "picture" && p.art === q.art),
        );
        if (alt) {
          bySection.picture.push(alt);
          used.add(alt.id);
          continue;
        }
      }
    }

    bySection[slot.section].push(picked);
  }

  // Present the sections in a stable order regardless of draw order.
  const questions = order.flatMap((id) => bySection[id]);
  const minutes = Math.max(5, Math.round((questions.length + 1) * 0.55));

  return {
    questions,
    bySection,
    tracks,
    counts: { questions: questions.length + 1, tracks: tracks.length, minutes },
  };
}
