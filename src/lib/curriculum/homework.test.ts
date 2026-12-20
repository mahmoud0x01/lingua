import { describe, expect, it } from "vitest";
import { answerKey, buildHomework } from "./homework";
import type { TrialLesson } from "./types";

const lesson: TrialLesson = {
  level: "B1",
  title: "Test lesson",
  promise: "You can do the thing.",
  durationMin: 20,
  vocab: [
    { en: "out of the blue", translation: "внезапно", example: "He called out of the blue." },
    { en: "turn out", translation: "оказаться", example: "It turned out fine." },
  ],
  dialogue: { setting: "Somewhere", lines: [{ speaker: "A", text: "Hello." }] },
  grammar: {
    name: "Past simple",
    rule: "Use it for finished actions.",
    examples: [{ correct: "I walked home.", note: "Finished action." }],
  },
  focus: "You can talk about finished events in the past.",
  stages: [
    {
      name: "Warm-up",
      minutes: 5,
      teacher: "Ask about the weekend.",
      student: "Answers with past forms.",
      script: {
        say: "What did you do at the weekend?",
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
      minutes: 10,
      teacher: "Model the past simple.",
      student: "Repeats and notes the form.",
      script: {
        say: "Listen to how I say it.",
        ask: "Where is the -ed?",
        ifStuck: "Repeat after me once.",
        explain: ["Probe explain point long enough to be speakable aloud.", "A second probe point."],
        practice: {
          instruction: "Probe instruction.",
          items: ["One", "Two", "Three"],
          answers: ["Uno", "Dos", "Tres"],
        },
      },
    },
  ],
  production: {
    instruction: "Tell me what you did last weekend.",
    writtenInstruction: "Write about what you did last weekend.",
    requirements: ["Use at least three past simple verbs.", "Tell it in order."],
    model: "On Saturday I walked to the market and bought some fruit.",
  },
  wrapUp: {
    achieved: "You can describe a finished event without prompting.",
    nextStep: "Write six sentences about last weekend.",
    watchFor: ["Dropping the -ed ending", "Using present forms for past events"],
  },
  playbook: {
    opening: "Let's start with your weekend.",
    closing: "That's the hour. I'll send the worksheet.",
    correction: "Correct only the -ed ending here.",
    onScreen: ["This playbook."],
  },
  exercises: [
    { kind: "gap", prompt: "I ___ home yesterday.", answer: "walked", hint: "past simple" },
    { kind: "choice", prompt: "Pick one.", options: ["a", "b", "c"], answer: 1 },
    { kind: "transform", prompt: "Make it negative: I walked.", answer: "I did not walk." },
    {
      kind: "match",
      prompt: "Match the word to its meaning.",
      pairs: [
        ["alpha", "one"],
        ["beta", "two"],
        ["gamma", "three"],
        ["delta", "four"],
      ],
    },
  ],
};

describe("buildHomework", () => {
  it("carries the lesson identity through", () => {
    const hw = buildHomework(lesson);
    expect(hw.level).toBe("B1");
    expect(hw.lessonTitle).toBe("Test lesson");
    expect(hw.vocab).toHaveLength(2);
  });

  it("never leaks a gap answer", () => {
    const hw = buildHomework(lesson);
    const gap = hw.exercises[0];
    expect(gap?.kind).toBe("gap");
    expect(JSON.stringify(gap)).not.toContain("walked");
    expect(gap).not.toHaveProperty("answer");
  });

  it("never leaks a transform answer", () => {
    const hw = buildHomework(lesson);
    const transform = hw.exercises[2];
    expect(transform).not.toHaveProperty("answer");
    expect(JSON.stringify(transform)).not.toContain("did not walk");
  });

  it("never leaks the correct choice index", () => {
    const hw = buildHomework(lesson);
    const choice = hw.exercises[1];
    expect(choice).not.toHaveProperty("answer");
    expect(choice).not.toHaveProperty("correct");
  });

  it("removes pairing information from match exercises", () => {
    const hw = buildHomework(lesson);
    const match = hw.exercises[3];
    expect(match?.kind).toBe("match");
    if (match?.kind !== "match") throw new Error("expected match");
    expect(match).not.toHaveProperty("pairs");
    expect(match.left).toEqual(["alpha", "beta", "gamma", "delta"]);
    expect(match.right).toHaveLength(4);
    expect([...match.right].sort()).toEqual(["four", "one", "three", "two"]);
  });

  it("actually shuffles the right column, so order is not the answer", () => {
    const hw = buildHomework(lesson);
    const match = hw.exercises[3];
    if (match?.kind !== "match") throw new Error("expected match");
    expect(match.right).not.toEqual(["one", "two", "three", "four"]);
  });

  it("is deterministic across calls", () => {
    const a = buildHomework(lesson);
    const b = buildHomework(lesson);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("does not mutate the source lesson", () => {
    const before = JSON.stringify(lesson);
    buildHomework(lesson);
    expect(JSON.stringify(lesson)).toBe(before);
  });

  it("builds a writing task that references the lesson's own vocabulary", () => {
    const hw = buildHomework(lesson);
    expect(hw.writing.support).toEqual(["out of the blue", "turn out"]);
    expect(hw.writing.sentenceCount).toBeGreaterThan(0);
  });
});

describe("answerKey", () => {
  it("resolves every exercise kind to readable answers", () => {
    const key = answerKey(lesson);
    expect(key).toHaveLength(4);
    expect(key[0]).toBe("1. walked");
    expect(key[1]).toBe("2. b");
    expect(key[2]).toBe("3. I did not walk.");
    expect(key[3]).toContain("alpha — one");
  });

  it("produces the same number of answers as exercises", () => {
    expect(answerKey(lesson)).toHaveLength(lesson.exercises.length);
  });
});
