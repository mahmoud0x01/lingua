import type { Homework, HomeworkExercise, TrialLesson } from "./types";

/**
 * Stable 32-bit FNV-1a hash. Used only to derive a deterministic shuffle seed
 * so that the same lesson always produces the same worksheet — a student who
 * re-downloads their homework gets the identical sheet, not a reshuffled one.
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 — small, fast, deterministic PRNG. */
function makeRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], seed: string): T[] {
  const random = makeRandom(hashString(seed));
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

/**
 * Strip the answers off one exercise.
 *
 * The `match` case is the one that genuinely changes shape: keeping `pairs`
 * would hand the student the solution, so it becomes two independent columns
 * with the right-hand side shuffled.
 */
function toHomeworkExercise(
  exercise: TrialLesson["exercises"][number],
  seed: string,
  index: number,
): HomeworkExercise {
  switch (exercise.kind) {
    case "gap":
      return exercise.hint
        ? { kind: "gap", prompt: exercise.prompt, hint: exercise.hint }
        : { kind: "gap", prompt: exercise.prompt };
    case "choice":
      return { kind: "choice", prompt: exercise.prompt, options: [...exercise.options] };
    case "transform":
      return { kind: "transform", prompt: exercise.prompt };
    case "match":
      return {
        kind: "match",
        prompt: exercise.prompt,
        left: exercise.pairs.map((pair) => pair[0]),
        right: shuffled(
          exercise.pairs.map((pair) => pair[1]),
          `${seed}:match:${index}`,
        ),
      };
  }
}

/**
 * Build the student-facing worksheet from a lesson.
 *
 * Deterministic by construction: no randomness beyond the seeded shuffle, no
 * model call, no clock. The writing task is assembled from the lesson's own
 * vocabulary and grammar point so the homework always follows from what was
 * actually taught rather than being generically themed.
 */
export function buildHomework(lesson: TrialLesson): Homework {
  const seed = `${lesson.level}:${lesson.title}`;

  const support = lesson.vocab.slice(0, 6).map((item) => item.en);

  return {
    level: lesson.level,
    lessonTitle: lesson.title,
    vocab: lesson.vocab.map((item) => ({ ...item })),
    exercises: lesson.exercises.map((exercise, index) =>
      toHomeworkExercise(exercise, seed, index),
    ),
    writing: {
      /*
       * The writing task is the production task, restated for a student working
       * alone. Reusing it means the worksheet practises what the call set up
       * rather than a generic "write about your life" prompt that ignores the
       * grammar of the lesson. `writtenInstruction`, not `instruction`: the
       * spoken form says "tell me", sets a timer and bans notes, none of which
       * mean anything on a sheet.
       */
      instruction:
        `${lesson.production.writtenInstruction} ` +
        "Use at least four words from the box below, and check the grammar point " +
        "you practised in the lesson.",
      support,
      sentenceCount: lesson.level === "A1" || lesson.level === "A2" ? 4 : 6,
    },
  };
}

/**
 * The lesson's exercises with answers intact, for the tutor's answer key.
 * Kept separate from `buildHomework` so the two documents can never be
 * confused for one another.
 */
export function answerKey(lesson: TrialLesson): string[] {
  return lesson.exercises.map((exercise, index) => {
    const n = index + 1;
    switch (exercise.kind) {
      case "gap":
        return `${n}. ${exercise.answer}`;
      case "choice":
        return `${n}. ${exercise.options[exercise.answer] ?? ""}`;
      case "match":
        return `${n}. ${exercise.pairs.map((pair) => `${pair[0]} — ${pair[1]}`).join("; ")}`;
      case "transform":
        return `${n}. ${exercise.answer}`;
    }
  });
}
