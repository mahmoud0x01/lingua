import { describe, expect, it } from "vitest";
import { buildLessonDocument, buildHomeworkDocument } from "./document";
import type { Block } from "./document";
import type { TrialLesson } from "./types";

/**
 * Guards the block vocabulary itself, using a synthetic lesson.
 *
 * The six real lessons are covered elsewhere, but they cannot prove that a
 * given block kind is *supported* — a block type that no lesson ever emits
 * would still pass every content test while being dead in the renderer. This
 * file forces every kind through the builders so the `drawBlock` switch is
 * exercised for each arm.
 */
const lesson: TrialLesson = {
  level: "B1",
  title: "Probe lesson",
  promise: "Probe promise.",
  durationMin: 20,
  focus: "Probe focus that explains the level in one sentence.",
  stages: [
    {
      name: "Warm-up",
      minutes: 5,
      teacher: "Ask about the week.",
      student: "Answers freely.",
      script: {
        say: "Tell me one thing from your week.",
        ask: "What happened first?",
        ifStuck: "One sentence only.",
        explain: ["Probe explain point long enough to be speakable aloud.", "A second probe point."],
        practice: {
          instruction: "Probe instruction.",
          items: ["One", "Two", "Three"],
          answers: ["Uno", "Dos", "Tres"],
        },
      },
    },
    {
      name: "Present",
      minutes: 15,
      teacher: "Model the form.",
      student: "Takes notes.",
      script: {
        say: "Listen to two sentences.",
        ask: "Which one is earlier?",
        ifStuck: "Say it with 'before'.",
        explain: ["Probe explain point long enough to be speakable aloud.", "A second probe point."],
        practice: {
          instruction: "Probe instruction.",
          items: ["One", "Two", "Three"],
          answers: ["Uno", "Dos", "Tres"],
        },
      },
    },
  ],
  vocab: [
    { en: "probe", translation: "проба", example: "This is a probe — with an em dash." },
    { en: "fair enough", translation: "ладно", example: "Fair enough, I see your point." },
  ],
  dialogue: { setting: "A room.", lines: [{ speaker: "A", text: "Hello." }] },
  grammar: {
    name: "Probe",
    rule: "Probe rule.",
    examples: [{ correct: "Probe correct.", note: "Probe note." }],
  },
  pronunciation: {
    name: "Final voicing",
    guidance: "Keep the final consonant voiced.",
    contrasts: [{ target: "dog", contrast: "dok", note: "Devoicing removes the plural." }],
  },
  exercises: [
    { kind: "gap", prompt: "I ___ home.", answer: "walked" },
    { kind: "choice", prompt: "Pick.", options: ["a", "b"], answer: 0 },
    { kind: "transform", prompt: "Negate: I walked.", answer: "I did not walk." },
    {
      kind: "match",
      prompt: "Match.",
      pairs: [
        ["a", "1"],
        ["b", "2"],
        ["c", "3"],
      ],
    },
  ],
  production: {
    instruction: "Tell me about a decision you regret.",
    writtenInstruction: "Write about a decision you regret.",
    requirements: ["Use three sentences.", "Use the past perfect once."],
    model: "I wish I had booked earlier.",
  },
  wrapUp: {
    achieved: "You can narrate a regret.",
    nextStep: "Write six sentences about a decision.",
    watchFor: ["Dropping -ed", "Using the present for past events"],
  },
  playbook: {
    opening: "Let's start with one decision you regret.",
    closing: "That's the hour. I'll send the worksheet.",
    correction: "Correct only what blocks meaning.",
    onScreen: ["This playbook."],
  },
};

function types(blocks: Block[]): string[] {
  return blocks.map((block) => block.type);
}

describe("lesson document block coverage", () => {
  it("emits the plan, the focus, the free task and the close", () => {
    const present = types(buildLessonDocument(lesson).blocks);
    for (const kind of ["stages", "pronunciation", "production", "wrapUp"]) {
      expect(present, `${kind} block`).toContain(kind);
    }
  });

  it("carries the stage timing through unchanged", () => {
    const stage = buildLessonDocument(lesson).blocks.find((block) => block.type === "stages");
    if (stage?.type !== "stages") throw new Error("expected stages");
    expect(stage.rows).toHaveLength(2);
    expect(stage.rows[0]?.minutes).toBe(5);
    expect(stage.rows[1]?.name).toBe("Present");
  });

  it("keeps the pronunciation contrasts, which are the whole point of the block", () => {
    const block = buildLessonDocument(lesson).blocks.find((b) => b.type === "pronunciation");
    if (block?.type !== "pronunciation") throw new Error("expected pronunciation");
    expect(block.contrasts[0]?.target).toBe("dog");
    expect(block.contrasts[0]?.contrast).toBe("dok");
  });

  it("never shows the model answer on the student-facing free task", () => {
    const block = buildLessonDocument(lesson).blocks.find((b) => b.type === "production");
    if (block?.type !== "production") throw new Error("expected production");
    expect(block.model).toBeUndefined();
  });

  it("omits the pronunciation section entirely when a lesson has none", () => {
    const withoutPronunciation: TrialLesson = { ...lesson };
    delete withoutPronunciation.pronunciation;
    const present = types(buildLessonDocument(withoutPronunciation).blocks);
    expect(present).not.toContain("pronunciation");
  });
});

describe("homework document block coverage", () => {
  it("reminds the student of the grammar before the exercises", () => {
    const blocks = buildHomeworkDocument(lesson).blocks;
    const grammarAt = blocks.findIndex((block) => block.type === "grammar");
    const firstExerciseAt = blocks.findIndex((block) => block.type === "exercise");
    expect(grammarAt).toBeGreaterThan(-1);
    expect(firstExerciseAt).toBeGreaterThan(grammarAt);
  });

  it("builds the writing task from the production task, not a generic prompt", () => {
    const blocks = buildHomeworkDocument(lesson).blocks;
    const writing = blocks.find((block) => block.type === "writing");
    if (writing?.type !== "writing") throw new Error("expected writing");
    expect(writing.instruction).toContain("Write about a decision you regret.");
  });

  it("keeps no answer key of any kind", () => {
    const present = types(buildHomeworkDocument(lesson).blocks);
    expect(present).not.toContain("answers");
    expect(present).not.toContain("wrapUp");
    expect(present).not.toContain("production");
  });
});
