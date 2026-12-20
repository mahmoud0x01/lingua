import type { CEFRLevel } from "@/types";

/**
 * A single trial lesson: the one free showcase lesson per level.
 *
 * These are deliberately *not* a course. The multi-lesson teaching path lives
 * in `src/lib/plans.ts` (`TRANSITIONS`); this library exists so that during a
 * trial call the tutor can assign a level and immediately have something real
 * to teach from, then hand the student a matching worksheet.
 *
 * All lesson prose is English (it is the language being taught). The only
 * Russian permitted is the `translation` field on a vocabulary item, because a
 * gloss is more useful to a learner than an English definition they cannot yet
 * read.
 */

export interface VocabItem {
  /** The target English word or phrase. */
  en: string;
  /** Russian gloss. Short — one or two words, not a sentence. */
  translation: string;
  /** A natural English example sentence that uses `en` verbatim. */
  example: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface Dialogue {
  /** Where the conversation happens, e.g. "A cafe on a Saturday morning". */
  setting: string;
  lines: DialogueLine[];
}

export interface GrammarExample {
  /** A sentence that follows the rule. */
  correct: string;
  /** Optional sentence that breaks it, shown struck through in the PDF. */
  wrong?: string;
  /** Why `correct` is right, in one short English sentence. */
  note: string;
}

export interface GrammarPoint {
  /** e.g. "Present simple: he / she / it" */
  name: string;
  /** The rule in plain English, max ~2 sentences. */
  rule: string;
  examples: GrammarExample[];
}

export type Exercise =
  | {
      kind: "gap";
      /** Contains exactly one `___` marker where the answer belongs. */
      prompt: string;
      answer: string;
      /** Optional nudge, e.g. "use the present simple". */
      hint?: string;
    }
  | {
      kind: "choice";
      prompt: string;
      options: string[];
      /** Index into `options`. */
      answer: number;
    }
  | {
      kind: "match";
      /** Instruction line, e.g. "Match each word to its opposite." */
      prompt: string;
      /** [left, right] pairs. The PDF shuffles the right column when rendering. */
      pairs: [string, string][];
    }
  | {
      kind: "transform";
      /** The sentence to change, plus the instruction, in one line. */
      prompt: string;
      answer: string;
    };

export type ExerciseKind = Exercise["kind"];

export interface TrialLesson {
  level: CEFRLevel;
  /** The lesson's name — should sound worth showing up for. */
  title: string;
  /** One sentence, second person: what the student walks away able to do. */
  promise: string;
  /**
   * Teaching time in minutes. Always 20 for a trial lesson.
   *
   * A trial is the sample, not the product. Twenty minutes is enough to teach
   * one point properly and prove the tutor is worth paying for; anything
   * longer stops being a sample and starts competing with the paid lesson,
   * which is forty minutes. The stage minutes must sum to exactly this.
   */
  durationMin: number;
  /**
   * What the level actually means in practice, in one sentence the tutor can
   * say out loud on a call. Distinct from `promise`, which sells: this one
   * explains.
   */
  focus: string;
  /** Ordered teaching phases with their own timing. */
  stages: LessonStage[];
  vocab: VocabItem[];
  dialogue: Dialogue;
  grammar: GrammarPoint;
  /**
   * A second language point that belongs to the same lesson but is not grammar
   * — stress, weak forms, intonation, or a typical L1-Russian slip. Optional
   * because not every level needs one in a trial lesson.
   */
  pronunciation?: PronunciationFocus;
  /**
   * The level's grammar AND the first exercise that targets it. `beginner` is
   * for word-order/agreement slips that survive into B1 and beyond, so the
   * worksheet always has one easy win before the hard items.
   */
  exercises: Exercise[];
  /**
   * The same language point as `grammar.name`, stated as a target sentence the
   * student must produce unaided. Answer key shows the model version.
   */
  production: ProductionTask;
  /** How to wrap up: what to review, what to set, what to watch for. */
  wrapUp: WrapUp;
  /** The call as a runnable script: opening, closing, correction policy. */
  playbook: LessonPlaybook;
}

/**
 * The freer-practice task: a real situation, not a sentence drill.
 *
 * Closing a lesson on a gap-fill leaves the student able to complete worksheets
 * and nothing else. This asks them to use the grammar to say something true
 * about their own life, which is also what tells the tutor whether the lesson
 * landed.
 */
export interface ProductionTask {
  /** The scenario, e.g. "Tell me about a decision you regret." */
  instruction: string;
  /**
   * The same task restated for a student writing alone at home.
   *
   * `instruction` is spoken: it is what the tutor says out loud on the call, so
   * it may say "tell me", set a time limit, or ban notes. A worksheet has no
   * tutor and no clock, so the written form must stand on its own — no "tell
   * me", no "give me", no time limit, no "no notes". Required rather than
   * optional so a new level cannot silently inherit the spoken wording again.
   */
  writtenInstruction: string;
  /** Requirements the answer must meet, e.g. "at least 3 sentences". */
  requirements: string[];
  /** A model answer the answer key can show. Uses the lesson's own vocab. */
  model: string;
}

/**
 * What the tutor actually says during one stage, word for word.
 *
 * `LessonStage.teacher` describes the activity — "put two events on the board
 * out of order". That is a note to yourself, not something you can say with a
 * student listening. A live call needs three different things: the exact words
 * that open the stage, the one question that tells you whether it landed, and a
 * simpler version to drop to when the answer is a shrug. Those cannot be
 * derived from the activity description without producing filler, so they are
 * authored per stage.
 */
export interface StageScript {
  /** The opening words for this stage, said verbatim. */
  say: string;
  /** The single question that shows the stage landed. One question, not three. */
  ask: string;
  /** What to drop to when the student gives nothing back. */
  ifStuck: string;
  /**
   * The teaching itself, as 2–4 points in order.
   *
   * These are the sentences the tutor says *after* `say`, to make the point
   * land: one idea each, in the order the student needs them, written so they
   * can be read aloud without editing. They are not a summary of the stage —
   * a summary is useless in the room, because the tutor already knows what the
   * stage is about.
   */
  explain: string[];
  /** The quick check done aloud before moving on. */
  practice: MiniPractice;
}

/**
 * The mini practice that closes a section.
 *
 * A 45-minute call that only talks at the student loses them by minute twenty.
 * Each stage therefore ends with a short spoken drill — three to five items,
 * no paper, no writing — that proves the point landed before the tutor moves
 * on. Answers are separate so a presenter view can hide them while the student
 * is looking at the screen.
 */
export interface MiniPractice {
  /** Spoken instruction that starts the drill. */
  instruction: string;
  /** 3–5 short items the student completes aloud, one at a time. */
  items: string[];
  /** Model answer per item, same index. Tutor-facing, never shown by default. */
  answers: string[];
}

/** One phase of a 45-minute lesson, with the time it should take. */
export interface LessonStage {
  /** e.g. "Warm-up", "Present", "Controlled practice". */
  name: string;
  /** Minutes. The set of stage minutes should sum to `durationMin`. */
  minutes: number;
  /** What the tutor does and says, in plain English. */
  teacher: string;
  /** What the student is expected to be doing. */
  student: string;
  /** The speakable layer: what to say, what to ask, where to fall back to. */
  script: StageScript;
}

/**
 * The trial call as a running script rather than a list of activities.
 *
 * This is the difference between a lesson plan and a playbook: the opening is
 * the literal first thing the tutor says, so a call never starts with an
 * awkward silence, and the correction policy is decided in advance rather than
 * improvised — which is when tutors either over-correct a nervous stranger or
 * correct nothing and lose the sale.
 */
export interface LessonPlaybook {
  /** Verbatim first words. Must work with no warm-up conversation. */
  opening: string;
  /** Verbatim close, including how the trial is framed as a next step. */
  closing: string;
  /** What to correct during the call, and what to let go for now. */
  correction: string;
  /** What has to be visible on the shared screen before the call starts. */
  onScreen: string[];
}

/**
 * A sound or stress point, plus the specific Russian-L1 interference that makes
 * it worth a slot in the lesson.
 */
export interface PronunciationFocus {
  /** e.g. "Word stress", "Weak forms: schwa". */
  name: string;
  /** The rule or target in one or two sentences. */
  guidance: string;
  /** Minimal pairs or contrast items to drill. */
  contrasts: { target: string; contrast: string; note: string }[];
}

/** Session close: what to consolidate, set, and flag for next time. */
export interface WrapUp {
  /** One line on what the student should already own by the end. */
  achieved: string;
  /** Concrete next step after the call, e.g. "book the next lesson". */
  nextStep: string;
  /** Errors to keep an eye on next time, phrased for the tutor. */
  watchFor: string[];
}

/** A production task generated from the lesson without any model call. */
export interface HomeworkWritingTask {
  instruction: string;
  /** Words the student is expected to reuse; shown as a support box. */
  support: string[];
  /** How many sentences to write. */
  sentenceCount: number;
}

/**
 * The student-facing form of an exercise: the same task with no answer on it.
 *
 * Kept as a separate union rather than `Omit<Exercise, "answer">` because the
 * `match` case needs a genuinely different shape — the student gets a shuffled
 * right-hand bank with no pairing information at all.
 */
export type HomeworkExercise =
  | { kind: "gap"; prompt: string; hint?: string }
  | { kind: "choice"; prompt: string; options: string[] }
  | { kind: "match"; prompt: string; left: string[]; right: string[] }
  | { kind: "transform"; prompt: string };

/**
 * Deterministic homework, derived entirely from the lesson.
 *
 * Nothing here is AI-authored at runtime: `buildHomework()` strips the answers
 * from `lesson.exercises` and assembles a writing task from the grammar
 * examples. Two calls produce byte-identical output.
 */
export interface Homework {
  level: CEFRLevel;
  /** Carried over from the lesson so the tutor knows what it follows. */
  lessonTitle: string;
  vocab: VocabItem[];
  exercises: HomeworkExercise[];
  writing: HomeworkWritingTask;
}
