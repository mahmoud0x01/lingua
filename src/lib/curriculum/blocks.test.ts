import { describe, expect, it } from "vitest";
import {
  buildHomeworkDocument,
  buildStudentLessonDocument,
  buildTutorScriptDocument,
} from "./document";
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
const example = {
  item: "I ___ (walk) home yesterday.",
  answer: "walked",
  why: "Yesterday sets the past, and the verb takes -ed.",
};

const lesson: TrialLesson = {
  level: "B1",
  title: "Probe lesson",
  promise: "Probe promise.",
  objective: "Probe objective: say what happened, in order.",
  durationMin: 20,
  focus: "Probe focus that explains the level in one sentence.",
  stages: [
    {
      name: "Warm-up",
      minutes: 5,
      teacher: "Ask about the week.",
      student: "Answers freely.",
      objective: "Get two events on the table before any grammar.",
      studentTask: "Write two things that happened this week.",
      script: {
        say: "Tell me one thing from your week.",
        ask: "What happened first?",
        ifStuck: "One sentence only.",
        explain: [
          "Probe explain point long enough to be speakable aloud.",
          "A second probe point.",
        ],
        practice: {
          instruction: "Probe instruction.",
          example,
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
        explain: [
          "Probe explain point long enough to be speakable aloud.",
          "A second probe point.",
        ],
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
    { kind: "gap", prompt: "I ___ home.", answer: "walked", example },
    { kind: "choice", prompt: "Pick.", options: ["a", "b"], answer: 0, hint: "One is a verb." },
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
    selfCheck: ["Can you say what happened first?", "Can you use the past perfect once?"],
  },
  playbook: {
    opening: "Let's start with one decision you regret.",
    closing: "That's the hour. I'll send the worksheet.",
    correction: "Correct only what blocks meaning.",
    onScreen: ["This playbook."],
  },
};

/**
 * The same lesson with every optional learner-facing field deleted.
 *
 * The content library does not carry these yet, so graceful degradation is the
 * behaviour that actually ships today: every renderer must omit cleanly rather
 * than printing "undefined" or an empty heading.
 */
function bare(input: TrialLesson): TrialLesson {
  const copy: TrialLesson = {
    ...input,
    stages: input.stages.map((stage) => ({
      name: stage.name,
      minutes: stage.minutes,
      teacher: stage.teacher,
      student: stage.student,
      script: {
        ...stage.script,
        practice: {
          instruction: stage.script.practice.instruction,
          items: [...stage.script.practice.items],
          answers: [...stage.script.practice.answers],
        },
      },
    })),
    exercises: input.exercises.map((exercise) => {
      const copy: Record<string, unknown> = { ...exercise };
      delete copy.example;
      delete copy.hint;
      return copy as unknown as TrialLesson["exercises"][number];
    }),
    wrapUp: {
      achieved: input.wrapUp.achieved,
      nextStep: input.wrapUp.nextStep,
      watchFor: [...input.wrapUp.watchFor],
    },
  };
  delete copy.objective;
  return copy;
}

function types(blocks: Block[]): string[] {
  return blocks.map((block) => block.type);
}

function sectionTitles(blocks: Block[]): string[] {
  return blocks.flatMap((block) => (block.type === "section" ? [block.title] : []));
}

describe("student lesson document block coverage", () => {
  it("emits every learner-facing block kind the new sections need", () => {
    const present = types(buildStudentLessonDocument(lesson).blocks);
    for (const kind of [
      "objective",
      "stageBrief",
      "workedExample",
      "drill",
      "checklist",
      "writing",
      "answers",
    ]) {
      expect(present, `${kind} block`).toContain(kind);
    }
  });

  it("prints the learner sections in exact order", () => {
    expect(sectionTitles(buildStudentLessonDocument(lesson).blocks)).toEqual([
      "What you will be able to do",
      "Vocabulary",
      "Dialogue",
      "Language point",
      "Sound",
      "Work through the lesson",
      "Exercises",
      "Write your own",
      "Check yourself",
      "Answer key",
      "What to practise next",
    ]);
  });

  it("carries the stage timing and objective into the brief", () => {
    const briefs = buildStudentLessonDocument(lesson).blocks.filter(
      (block) => block.type === "stageBrief",
    );
    // Stage 2 carries neither learner-facing field, so it prints nothing: a
    // numbered heading with nothing under it is worse than absent.
    expect(briefs).toHaveLength(1);
    const first = briefs[0];
    if (first?.type !== "stageBrief") throw new Error("expected stageBrief");
    expect(first.index).toBe(1);
    expect(first.minutes).toBe(5);
    expect(first.name).toBe("Warm-up");
    expect(first.objective).toBe("Get two events on the table before any grammar.");
  });

  it("uses the learner's own task as the drill instruction", () => {
    const drill = buildStudentLessonDocument(lesson).blocks.find(
      (block) => block.type === "drill",
    );
    if (drill?.type !== "drill") throw new Error("expected drill");
    // `script.practice.instruction` is spoken by a tutor ("I ask a question,
    // you answer out loud"); the learner's drill opens with `studentTask`.
    expect(drill.instruction).toBe(lesson.stages[0]?.studentTask);
    expect(drill.items).toEqual(lesson.stages[0]?.script.practice.items);
  });

  it("keeps a stage that has only an objective, and gives it no drill", () => {
    const objectiveOnly: TrialLesson = {
      ...lesson,
      stages: [
        {
          ...(lesson.stages[0] as TrialLesson["stages"][number]),
          studentTask: undefined,
        },
      ],
    };
    const blocks = buildStudentLessonDocument(objectiveOnly).blocks;
    const briefs = blocks.filter((block) => block.type === "stageBrief");
    expect(briefs).toHaveLength(1);
    expect(blocks.some((block) => block.type === "drill")).toBe(false);
    // The drill's worked example goes with the drill: an example with no
    // practice under it is a second item on a stage that has no first one.
    const briefAt = blocks.findIndex((block) => block.type === "stageBrief");
    const sectionAfter = blocks.findIndex(
      (block, index) => index > briefAt && block.type === "section",
    );
    const between = blocks.slice(briefAt + 1, sectionAfter);
    expect(between.some((block) => block.type === "workedExample")).toBe(false);
  });

  it("contains no tutor voice at all", () => {
    const blocks = buildStudentLessonDocument(lesson).blocks;
    // The whole point of the split: a `script` block is the tutor's run sheet
    // and carries per-item answers, so its presence here is a leak.
    expect(blocks.some((block) => block.type === "script")).toBe(false);
    const text = JSON.stringify(blocks);
    for (const stage of lesson.stages) {
      // Every field that belongs to the tutor's side of the room: what they
      // say, what they ask, their fallback, their explanation, the drill
      // instruction they speak, and their own note on the stage.
      const tutorOnly = [
        stage.script.say,
        stage.script.ask,
        stage.script.ifStuck,
        stage.script.practice.instruction,
        stage.teacher,
        stage.student,
        ...stage.script.explain,
        ...stage.script.practice.answers,
      ];
      for (const phrase of tutorOnly) {
        expect(text, `${stage.name} leaked "${phrase}"`).not.toContain(phrase);
      }
    }
  });

  it("puts a worked example before every drill that has one", () => {
    const blocks = buildStudentLessonDocument(lesson).blocks;
    const drillAt = blocks.findIndex((block) => block.type === "drill");
    const exampleAt = blocks.findIndex((block) => block.type === "workedExample");
    expect(drillAt, "no drill").toBeGreaterThan(-1);
    expect(exampleAt, "no worked example").toBeGreaterThan(-1);
    // Before the drill it belongs to, not the second stage's.
    expect(exampleAt).toBeLessThan(drillAt);
  });

  it("puts each exercise's example directly above that exercise", () => {
    const blocks = buildStudentLessonDocument(lesson).blocks;
    const exerciseAt = blocks.findIndex(
      (block) => block.type === "exercise" && block.number === 1,
    );
    if (blocks[exerciseAt]?.type !== "exercise") throw new Error("expected exercise 1");
    const before = blocks[exerciseAt - 1];
    if (before?.type !== "workedExample") throw new Error("expected example before exercise 1");
    expect(before.answer).toBe("walked");
  });

  it("ends on the answer key, after every exercise", () => {
    const blocks = buildStudentLessonDocument(lesson).blocks;
    const answersAt = blocks.findIndex((block) => block.type === "answers");
    const lastExerciseAt = types(blocks).lastIndexOf("exercise");
    expect(answersAt).toBeGreaterThan(lastExerciseAt);
    expect(blocks[answersAt + 1]?.type).toBe("note");
  });

  it("omits the pronunciation section entirely when a lesson has none", () => {
    const withoutPronunciation: TrialLesson = { ...lesson };
    delete withoutPronunciation.pronunciation;
    const present = types(buildStudentLessonDocument(withoutPronunciation).blocks);
    expect(present).not.toContain("pronunciation");
  });
});

describe("graceful degradation without the optional learner fields", () => {
  const plain = bare(lesson);

  it("falls back to the promise when there is no objective", () => {
    expect(plain.objective).toBeUndefined();
    const objective = buildStudentLessonDocument(plain).blocks.find(
      (block) => block.type === "objective",
    );
    if (objective?.type !== "objective") throw new Error("expected objective");
    // The section must never be empty: an empty first heading reads as a
    // broken PDF, so the promise is the fallback rather than a skip.
    expect(objective.text).toBe(plain.promise);
    expect(objective.text.trim().length).toBeGreaterThan(0);
  });

  it("prints no stage at all when no stage carries a learner-facing field", () => {
    const blocks = buildStudentLessonDocument(plain).blocks;
    expect(plain.stages.every((stage) => stage.studentTask === undefined)).toBe(true);
    expect(blocks.some((block) => block.type === "drill")).toBe(false);
    // No fallback to `stage.student`: that note is the tutor's third-person
    // description of the activity, and printing it here was the leak.
    expect(blocks.filter((block) => block.type === "stageBrief")).toHaveLength(0);
    expect(sectionTitles(blocks)).not.toContain("Work through the lesson");
    expect(JSON.stringify(blocks)).not.toContain("Answers freely.");
    expect(JSON.stringify(blocks)).not.toContain("Takes notes.");
  });

  it("emits no worked example anywhere when nothing carries one", () => {
    const blocks = buildStudentLessonDocument(plain).blocks;
    expect(blocks.some((block) => block.type === "workedExample")).toBe(false);
  });

  it("drops the check-yourself section rather than printing an empty checklist", () => {
    expect(plain.wrapUp.selfCheck).toBeUndefined();
    const present = types(buildStudentLessonDocument(plain).blocks);
    expect(present).not.toContain("checklist");
    expect(sectionTitles(buildStudentLessonDocument(plain).blocks)).toEqual([
      "What you will be able to do",
      "Vocabulary",
      "Dialogue",
      "Language point",
      "Sound",
      "Exercises",
      "Write your own",
      "Answer key",
      "What to practise next",
    ]);
  });

  it("leaks nothing into any document without the optional fields", () => {
    const text = JSON.stringify(buildStudentLessonDocument(plain).blocks);
    expect(text).not.toContain("undefined");
    expect(text).not.toContain("[object Object]");
  });
});

describe("tutor script document block coverage", () => {
  it("carries one script block per stage", () => {
    const blocks = buildTutorScriptDocument(lesson).blocks;
    expect(blocks.filter((block) => block.type === "script")).toHaveLength(2);
  });

  it("carries the practice answers, which this document alone may print", () => {
    const script = buildTutorScriptDocument(lesson).blocks.find(
      (block) => block.type === "script",
    );
    if (script?.type !== "script") throw new Error("expected script");
    expect(script.practice.answers).toEqual(["Uno", "Dos", "Tres"]);
  });

  it("opens with the playbook sections", () => {
    expect(sectionTitles(buildTutorScriptDocument(lesson).blocks)).toEqual([
      "Opening",
      "What to have on screen",
      "Correction policy",
      "The lesson, stage by stage",
      "If they say yes",
    ]);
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
