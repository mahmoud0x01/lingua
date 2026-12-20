import type { CEFRLevel } from "@/types";

/** The eight measured parts of the entrance test. */
export type ExamSectionId =
  | "grammar"
  | "vocabulary"
  | "sentence"
  | "mistake"
  | "matching"
  | "picture"
  | "listening"
  | "speaking";

export const EXAM_SECTION_LABEL: Record<ExamSectionId, string> = {
  grammar: "Грамматика",
  vocabulary: "Лексика",
  sentence: "Дополните предложение",
  mistake: "Найдите ошибку",
  matching: "Соответствия",
  picture: "Назовите предмет",
  listening: "Аудирование",
  speaking: "Говорение",
};

/** Studio-facing names. Kept English so tutor pages never mix languages. */
export const EXAM_SECTION_LABEL_EN: Record<ExamSectionId, string> = {
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  sentence: "Complete the sentence",
  mistake: "Find the mistake",
  matching: "Matching",
  picture: "Name the picture",
  listening: "Listening",
  speaking: "Speaking",
};

/* ------------------------------------------------------------------ */
/* The paper                                                           */
/* ------------------------------------------------------------------ */

/**
 * Every question carries the CEFR level it actually tests. That is the whole
 * trick behind a scorer that needs no model: a candidate who answers B2 items
 * correctly and fails C1 ones lands on B2, regardless of how many easy items
 * they also got right.
 */
interface QuestionBase {
  id: string;
  level: CEFRLevel;
  /** marks this item is worth; defaults to 1 */
  points?: number;
}

export interface ChoiceQuestion extends QuestionBase {
  kind: "choice";
  section: "grammar" | "vocabulary";
  prompt: string;
  options: string[];
  /** index into `options` */
  answer: number;
}

export interface SentenceQuestion extends QuestionBase {
  kind: "sentence";
  section: "sentence";
  /** the sentence, with `___` marking the gap */
  prompt: string;
  options: string[];
  answer: number;
}

export interface MistakeQuestion extends QuestionBase {
  kind: "mistake";
  section: "mistake";
  /** the sentence pre-split into selectable chunks; exactly one is wrong */
  parts: string[];
  answer: number;
}

export interface MatchQuestion extends QuestionBase {
  kind: "match";
  section: "matching";
  prompt: string;
  pairs: { left: string; right: string }[];
  /** right-hand options that belong to nothing */
  distractors?: string[];
}

export interface PictureQuestion extends QuestionBase {
  kind: "picture";
  section: "picture";
  /** key into PICTURE_ART */
  art: PictureKey;
  prompt: string;
  options: string[];
  answer: number;
}

export interface ListenQuestion extends QuestionBase {
  kind: "listen";
  section: "listening";
  /** id of the ListenTrack this question belongs to */
  track: string;
  prompt: string;
  options: string[];
  answer: number;
}

export type ExamQuestion =
  | ChoiceQuestion
  | SentenceQuestion
  | MistakeQuestion
  | MatchQuestion
  | PictureQuestion
  | ListenQuestion;

export const PICTURE_KEYS = [
  "kettle",
  "umbrella",
  "ladder",
  "anchor",
  "bucket",
  "scissors",
  "spoon",
  "broom",
] as const;
export type PictureKey = (typeof PICTURE_KEYS)[number];

/** A recorded dialogue the candidate listens to. */
export interface ListenTrack {
  id: string;
  title: string;
  /** site-relative path to the bundled mp3 */
  src: string;
  durationSec: number;
  setting: string;
  /** who is talking, as the transcript marks them */
  speakers: string[];
}

/** How the candidate answered. */
export type ExamAnswer =
  | { questionId: string; kind: "choice"; value: number }
  | { questionId: string; kind: "sentence"; value: number }
  | { questionId: string; kind: "mistake"; value: number }
  | { questionId: string; kind: "picture"; value: number }
  | { questionId: string; kind: "listen"; value: number }
  /** left index (as a string) → right text */
  | { questionId: string; kind: "match"; value: Record<string, string> };

export type AnswerMap = Record<string, ExamAnswer["value"]>;

/** One graded part of the paper, as the result page shows it. */
export interface ExamSectionScore {
  id: ExamSectionId;
  label: string;
  /** points earned, already weighted — may be fractional */
  earned: number;
  /** points available */
  available: number;
  /** 0–100, rounded */
  pct: number;
}

export interface ExamResult {
  id: string;
  takenAt: string;
  name: string;
  email?: string;
  /** the single level the paper supports */
  level: CEFRLevel;
  /** how firmly the paper places the candidate, 0–1 */
  confidence: number;
  /** the honest "somewhere between" band around `level` */
  rangeLow: CEFRLevel;
  rangeHigh: CEFRLevel;
  overallPct: number;
  sections: ExamSectionScore[];
  /** what the speaking answer actually contained, trimmed */
  speakingTranscript: string;
  /** seconds the candidate actually spent */
  durationSec: number;
  /** short, human sentences explaining the placement */
  notes: string[];
}
