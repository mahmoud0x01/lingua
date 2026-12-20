import { CEFR_LEVELS, type CEFRLevel } from "@/types";
import { SPEAKING_PROMPTS } from "./bank/speaking";
import type {
  AnswerMap,
  ExamAnswer,
  ExamQuestion,
  ExamResult,
  ExamSectionId,
  ExamSectionScore,
} from "./types";
import { EXAM_SECTION_LABEL } from "./types";

/**
 * Marking.
 *
 * Every function here takes the paper that was actually sat. Nothing reads a
 * shared, mutable "current paper", so two attempts graded in the same session —
 * or two different candidates — can never score each other's questions.
 */

function pointsFor(q: ExamQuestion): number {
  return q.points ?? 1;
}

/** True when the recorded answer to `q` is the correct one. */
export function isCorrect(q: ExamQuestion, answer: ExamAnswer["value"] | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  switch (q.kind) {
    case "choice":
    case "sentence":
    case "mistake":
    case "picture":
    case "listen":
      return answer === q.answer;
    case "match": {
      if (typeof answer !== "object" || answer === null) return false;
      const chosen = answer as Record<string, string>;
      return q.pairs.every((pair, index) => chosen[String(index)] === pair.right);
    }
  }
}

/** How many of a match question's pairs are aligned, used for partial credit. */
function matchHits(q: ExamQuestion, answer: ExamAnswer["value"] | undefined): number {
  if (q.kind !== "match" || typeof answer !== "object" || answer === null) return 0;
  const chosen = answer as Record<string, string>;
  return q.pairs.filter((pair, index) => chosen[String(index)] === pair.right).length;
}

/**
 * Marks one item out of its full weight. Matching scores per pair so a single
 * slip does not erase five correct pairings.
 */
export function earnedFor(q: ExamQuestion, answer: ExamAnswer["value"] | undefined): number {
  if (q.kind === "match") {
    return (matchHits(q, answer) / q.pairs.length) * pointsFor(q);
  }
  return isCorrect(q, answer) ? pointsFor(q) : 0;
}

/* ------------------------------------------------------------------ */
/* Speaking                                                            */
/* ------------------------------------------------------------------ */

/**
 * Speaking is scored by comparison, not by transcription quality.
 *
 * The candidate reads a fixed paragraph, so I already know every word they were
 * supposed to say. I measure what fraction of those words came back, in order,
 * with how many content words missing — which is a stable proxy for clarity and
 * fluency that does not depend on the recogniser being perfect. Quiet or absent
 * audio scores zero rather than being guessed at.
 */
export function scoreSpeaking(transcript: string, promptId?: string): {
  pct: number;
  matched: number;
  expected: number;
  words: number;
} {
  const prompt = SPEAKING_PROMPTS.find((p) => p.id === promptId) ?? SPEAKING_PROMPTS[0];
  const expectedWords = prompt.text
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const said = transcript
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (said.length === 0) {
    return { pct: 0, matched: 0, expected: expectedWords.length, words: 0 };
  }

  // Longest common subsequence over words: order-aware, tolerant of the
  // recogniser dropping or duplicating a word.
  const table: number[][] = Array.from({ length: expectedWords.length + 1 }, () =>
    new Array<number>(said.length + 1).fill(0),
  );
  for (let i = 1; i <= expectedWords.length; i += 1) {
    for (let j = 1; j <= said.length; j += 1) {
      table[i][j] =
        expectedWords[i - 1] === said[j - 1]
          ? table[i - 1][j - 1] + 1
          : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  const matched = table[expectedWords.length][said.length];
  const recall = matched / expectedWords.length;

  // Reciting far too little is a comprehension failure even if every word hit.
  const coverage = Math.min(1, said.length / (expectedWords.length * 0.6));
  const pct = Math.round(Math.min(recall, coverage) * 100);

  return { pct, matched, expected: expectedWords.length, words: said.length };
}

/* ------------------------------------------------------------------ */
/* Section totals                                                      */
/* ------------------------------------------------------------------ */

const SECTION_WEIGHT: Record<ExamSectionId, number> = {
  grammar: 18,
  vocabulary: 14,
  sentence: 12,
  mistake: 10,
  matching: 8,
  picture: 8,
  listening: 18,
  speaking: 12,
};

export const EXAM_SECTION_WEIGHTS = SECTION_WEIGHT;

function pct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/* ------------------------------------------------------------------ */
/* Placement                                                           */
/* ------------------------------------------------------------------ */

interface LevelStat {
  level: CEFRLevel;
  earned: number;
  available: number;
  accuracy: number;
}

/** Accuracy per level across a paper, easiest level first. */
export function levelBreakdown(answers: AnswerMap, questions: ExamQuestion[]): LevelStat[] {
  return CEFR_LEVELS.map((level) => {
    const items = questions.filter((q) => q.level === level);
    const available = items.reduce((sum, q) => sum + pointsFor(q), 0);
    const earned = items.reduce((sum, q) => sum + earnedFor(q, answers[q.id]), 0);
    return {
      level,
      earned,
      available,
      accuracy: available === 0 ? 0 : earned / available,
    };
  });
}

/**
 * The placement rule, in full, so it can be argued with:
 *
 *  1. A level counts as "reached" when accuracy on its items is at least 50%.
 *  2. The placement is the highest level reached, provided every level beneath
 *     it was also reached. A candidate who nails C1 items but fails the A2 ones
 *     gets no credit — that pattern means the easy items were skimmed, not that
 *     the person is advanced.
 *  3. Speaking acts as a gate: it can never raise the placement above what the
 *     written paper earned, and a near-silent recording lowers it by one step.
 *  4. Confidence is how far past the threshold the deciding level sits and how
 *     far below the next one was — a score of 49% is not the same as 12%.
 */
export function placement(
  answers: AnswerMap,
  speakingPct: number,
  questions: ExamQuestion[],
): { level: CEFRLevel; confidence: number } {
  const stats = levelBreakdown(answers, questions);
  const THRESHOLD = 0.5;

  let reached = CEFR_LEVELS[0];
  let decidedAccuracy = 0;
  for (const stat of stats) {
    if (stat.available === 0) continue;
    if (stat.accuracy >= THRESHOLD) {
      reached = stat.level;
      decidedAccuracy = stat.accuracy;
    } else {
      // Stop at the first level that breaks the ladder.
      break;
    }
  }

  // A pass on the very top level with nothing above it is decided by its own
  // accuracy; otherwise by the gap to the next level's accuracy.
  const index = CEFR_LEVELS.indexOf(reached);
  const next = stats[index + 1];
  const margin = next && next.available > 0 ? (THRESHOLD - next.accuracy) / THRESHOLD : 1;
  const headroom = decidedAccuracy;
  const confidence = Math.max(0.2, Math.min(0.97, 0.45 * headroom + 0.55 * Math.max(0, margin)));

  // Rule 3: the spoken sample can only pull the placement down.
  let level = reached;
  if (speakingPct < 20 && index > 0) {
    level = CEFR_LEVELS[index - 1];
  }

  return { level, confidence: Math.round(confidence * 100) / 100 };
}

/** The honest band shown beside the headline level. */
export function rangeFor(level: CEFRLevel): { low: CEFRLevel; high: CEFRLevel } {
  const index = CEFR_LEVELS.indexOf(level);
  return {
    low: CEFR_LEVELS[Math.max(0, index - 1)],
    high: CEFR_LEVELS[Math.min(CEFR_LEVELS.length - 1, index + 1)],
  };
}

/* ------------------------------------------------------------------ */
/* The finished result                                                 */
/* ------------------------------------------------------------------ */

function sectionScore(
  id: ExamSectionId,
  answers: AnswerMap,
  questions: ExamQuestion[],
  speaking: { pct: number },
): ExamSectionScore {
  const weight = SECTION_WEIGHT[id];
  if (id === "speaking") {
    return {
      id,
      label: EXAM_SECTION_LABEL[id],
      earned: Math.round((speaking.pct / 100) * weight * 10) / 10,
      available: weight,
      pct: speaking.pct,
    };
  }
  const items = questions.filter((q) => q.section === id);
  const total = items.reduce((sum, q) => sum + pointsFor(q), 0);
  const earned = items.reduce((sum, q) => sum + earnedFor(q, answers[q.id]), 0);
  const ratio = total === 0 ? 0 : earned / total;
  return {
    id,
    label: EXAM_SECTION_LABEL[id],
    earned: Math.round(ratio * weight * 10) / 10,
    available: weight,
    pct: pct(ratio * 100),
  };
}

export interface GradeInput {
  name: string;
  email?: string;
  /** the paper that was actually sat */
  questions: ExamQuestion[];
  answers: AnswerMap;
  transcript: string;
  speakingPromptId?: string;
  durationSec: number;
  now?: Date;
  id?: string;
}

export function gradeExam(input: GradeInput): ExamResult {
  const now = input.now ?? new Date();
  const speaking = scoreSpeaking(input.transcript, input.speakingPromptId);
  const { level, confidence } = placement(input.answers, speaking.pct, input.questions);
  const { low, high } = rangeFor(level);

  const sections = (Object.keys(SECTION_WEIGHT) as ExamSectionId[]).map((id) =>
    sectionScore(id, input.answers, input.questions, speaking),
  );

  const available = sections.reduce((sum, s) => sum + s.available, 0);
  const earned = sections.reduce((sum, s) => sum + s.earned, 0);
  const overallPct = pct(available === 0 ? 0 : (earned / available) * 100);

  const stats = levelBreakdown(input.answers, input.questions);
  // On a tie the higher level is the more informative claim, so it wins.
  const strongest = [...stats]
    .filter((s) => s.available > 0)
    .sort(
      (a, b) =>
        b.accuracy - a.accuracy ||
        CEFR_LEVELS.indexOf(b.level) - CEFR_LEVELS.indexOf(a.level),
    )[0];
  const weakest = [...stats]
    .filter((s) => s.available > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  const notes: string[] = [`Вы верно ответили на ${overallPct}% заданий.`];
  if (strongest && strongest.available > 0) {
    notes.push(`Сильнее всего вы справились с материалом уровня ${strongest.level}.`);
  }
  if (weakest && weakest.available > 0 && weakest.accuracy < 0.5) {
    notes.push(`Больше всего баллов потеряно на заданиях уровня ${weakest.level}.`);
  }
  if (speaking.pct < 40) {
    notes.push(
      speaking.pct === 0
        ? "Речь не распознана, поэтому устная часть оценена в ноль."
        : "Устная часть оценена низко — возможно, было тихо или запись прервалась.",
    );
  }
  notes.push(
    `Это соответствует уровню ${level} с уверенностью ${Math.round(confidence * 100)}%.`,
  );

  return {
    id: input.id ?? `exm_${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    takenAt: now.toISOString(),
    name: input.name.trim(),
    email: input.email?.trim() || undefined,
    level,
    confidence,
    rangeLow: low,
    rangeHigh: high,
    overallPct,
    sections,
    speakingTranscript: input.transcript.trim(),
    durationSec: Math.max(0, Math.round(input.durationSec)),
    notes,
  };
}

/** Two-letter band wording the result page uses instead of a bare percentage. */
export function confidenceLabel(
  confidence: number,
): "fairly sure" | "fairly confident" | "highly confident" {
  if (confidence >= 0.75) return "highly confident";
  if (confidence >= 0.5) return "fairly confident";
  return "fairly sure";
}
