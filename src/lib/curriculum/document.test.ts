import { describe, expect, it } from "vitest";
import { CEFR_LEVELS } from "@/types";
import { TRIAL_LESSONS } from "./index";
import {
  buildHomeworkDocument,
  buildStudentLessonDocument,
  buildTutorScriptDocument,
} from "./document";
import type { Block } from "./document";
import { buildHomework } from "./homework";
import type { TrialLesson } from "./types";

function flatten(blocks: Block[]): string {
  return JSON.stringify(blocks);
}

/** Every key an answer could hide under, in any exercise kind. */
const ANSWER_KEYS = ["answer", "answers", "correct", "correctIndex", "solution", "key"];

/**
 * Prose the student is *given* on the sheet: the vocabulary table and the
 * grammar reminder are printed in full, so an answer that also appears there is
 * teaching material rather than a leak — e.g. a gap answer that is itself one of
 * the lesson's words. Same guard the PDF export test uses.
 */
function taughtText(lesson: TrialLesson): string {
  const parts: string[] = [];
  for (const item of lesson.vocab) parts.push(item.en, item.translation, item.example);
  parts.push(lesson.grammar.name, lesson.grammar.rule);
  for (const example of lesson.grammar.examples) {
    parts.push(example.correct, example.note);
    if (example.wrong) parts.push(example.wrong);
  }
  return parts.join(" \n ");
}

function sectionTitles(blocks: Block[]): string[] {
  return blocks.flatMap((block) => (block.type === "section" ? [block.title] : []));
}

describe("student lesson document", () => {
  const build = buildStudentLessonDocument;

  it("opens with the title, the promise and the level meta", () => {
    const doc = build(TRIAL_LESSONS.B1);
    expect(doc.blocks[0]).toEqual({ type: "title", text: TRIAL_LESSONS.B1.title });
    expect(doc.blocks[1]).toEqual({ type: "subtitle", text: TRIAL_LESSONS.B1.promise });
    const meta = doc.blocks[2];
    expect(meta?.type).toBe("meta");
    if (meta?.type !== "meta") throw new Error("expected meta");
    expect(meta.items[0]).toContain("B1");
    expect(meta.items[0]).toContain("Intermediate");
  });

  it("carries every vocabulary item into the table", () => {
    const doc = build(TRIAL_LESSONS.C1);
    const table = doc.blocks.find((block) => block.type === "vocabTable");
    expect(table?.type).toBe("vocabTable");
    if (table?.type !== "vocabTable") throw new Error("expected table");
    expect(table.rows).toHaveLength(TRIAL_LESSONS.C1.vocab.length);
    expect(table.rows[0]?.en).toBe(TRIAL_LESSONS.C1.vocab[0]?.en);
  });

  it("includes the dialogue with its setting", () => {
    const doc = build(TRIAL_LESSONS.A2);
    const dialogue = doc.blocks.find((block) => block.type === "dialogue");
    if (dialogue?.type !== "dialogue") throw new Error("expected dialogue");
    expect(dialogue.setting).toBe(TRIAL_LESSONS.A2.dialogue.setting);
    expect(dialogue.lines).toHaveLength(TRIAL_LESSONS.A2.dialogue.lines.length);
  });

  it("numbers every exercise from one, in lesson order", () => {
    const doc = build(TRIAL_LESSONS.B2);
    const exercises = doc.blocks.filter((block) => block.type === "exercise");
    // Derived from the lesson: a trial now carries four exercises, and pinning
    // the number here would make every future cut look like a bug.
    expect(exercises).toHaveLength(TRIAL_LESSONS.B2.exercises.length);
    exercises.forEach((block, index) => {
      if (block.type !== "exercise") throw new Error("expected exercise");
      expect(block.number).toBe(index + 1);
    });
  });

  it("includes the answer key, because the student marks their own work", () => {
    const doc = build(TRIAL_LESSONS.A1);
    const answers = doc.blocks.find((block) => block.type === "answers");
    if (answers?.type !== "answers") throw new Error("expected answers");

    // Not `lesson.exercises.length`. `answerKey` maps over that same array, so
    // a length comparison agrees with itself no matter what the entries say —
    // it would pass on four empty strings. Pinning each entry to the exercise's
    // own answer is what turns this into a check.
    const source = TRIAL_LESSONS.A1.exercises;
    expect(answers.entries).toHaveLength(source.length);
    source.forEach((exercise, index) => {
      const entry = answers.entries[index] ?? "";
      expect(entry.startsWith(`${index + 1}. `), `answer ${index + 1} is not numbered`).toBe(true);
      const expected =
        exercise.kind === "choice"
          ? (exercise.options[exercise.answer] ?? "")
          : exercise.kind === "match"
            ? (exercise.pairs[0]?.[0] ?? "")
            : exercise.answer;
      expect(expected.length, `exercise ${index + 1} has no answer to key`).toBeGreaterThan(0);
      expect(entry, `answer ${index + 1} does not carry its exercise's answer`).toContain(
        expected,
      );
    });
  });

  it("names the file after the level and lesson", () => {
    const doc = build(TRIAL_LESSONS.B1);
    expect(doc.fileName).toBe("lingua-b1-the-film-with-no-subtitles-lesson");
    expect(doc.fileName).not.toMatch(/[^a-z0-9-]/);
  });

  it("labels itself as material, not homework", () => {
    const doc = build(TRIAL_LESSONS.C2);
    expect(doc.meta.kind).toBe("Lesson material");
  });

  it("prints the section titles in the one order a learner can follow", () => {
    const lesson = TRIAL_LESSONS.B1;
    // "Sound", "Work through the lesson" and "Check yourself" depend on content
    // that may be absent; every other title is mandatory, so this stays a full
    // ordered assertion rather than a subset check. "Work through" is derived
    // from the lesson's own learner-facing fields so the assertion follows the
    // content: all six levels now carry `objective`/`studentTask`, while a
    // synthetic fixture without them still expects no such section.
    const hasWork = lesson.stages.some((stage) => Boolean(stage.objective || stage.studentTask));
    const expected = [
      "What you will be able to do",
      "Vocabulary",
      "Dialogue",
      "Language point",
      ...(lesson.pronunciation ? ["Sound"] : []),
      ...(hasWork ? ["Work through the lesson"] : []),
      "Exercises",
      "Write your own",
      ...(lesson.wrapUp.selfCheck && lesson.wrapUp.selfCheck.length > 0 ? ["Check yourself"] : []),
      "Answer key",
      "What to practise next",
    ];
    expect(sectionTitles(build(lesson).blocks)).toEqual(expected);
  });

  it("never prints tutor voice", () => {
    for (const level of CEFR_LEVELS) {
      const doc = build(TRIAL_LESSONS[level]);
      // A script block carries `ifStuck` and per-item answers. On a sheet the
      // student is reading alone it is unusable prose that also leaks the key.
      expect(doc.blocks.some((block) => block.type === "script"), `${level} script`).toBe(false);
      const text = flatten(doc.blocks);
      for (const stage of TRIAL_LESSONS[level].stages) {
        // Every field that is spoken by the tutor. `practice.answers` is not
        // checked here — most are one word ("am"), which the sheet legitimately
        // prints in a hundred places; answers are kept out structurally instead
        // (`drill` has no answers field).
        const tutorOnly = [
          ["say", stage.script.say],
          ["ask", stage.script.ask],
          ["ifStuck", stage.script.ifStuck],
          ["practice.instruction", stage.script.practice.instruction],
          ...stage.script.explain.map((point, index) => [`explain ${index + 1}`, point] as const),
        ] as const;
        for (const [field, phrase] of tutorOnly) {
          expect(text, `${level} ${stage.name} leaked ${field}: "${phrase}"`).not.toContain(phrase);
        }
      }
    }
  });

  it("puts the answer key after the last exercise, so it is never read early", () => {
    for (const level of CEFR_LEVELS) {
      const blocks = build(TRIAL_LESSONS[level]).blocks;
      const answersAt = blocks.findIndex((block) => block.type === "answers");
      const lastExerciseAt = blocks.map((b) => b.type).lastIndexOf("exercise");
      expect(answersAt, `${level} answer key`).toBeGreaterThan(lastExerciseAt);
      // And it is the tail: only the closing note sits after it.
      expect(blocks.slice(answersAt + 1).map((b) => b.type)).toEqual(["note", "section", "note"]);
    }
  });
});

describe("tutor script document", () => {
  it("carries one script block per stage", () => {
    for (const level of CEFR_LEVELS) {
      const blocks = buildTutorScriptDocument(TRIAL_LESSONS[level]).blocks;
      const scripts = blocks.filter((block) => block.type === "script");
      expect(scripts, `${level} scripts`).toHaveLength(TRIAL_LESSONS[level].stages.length);
    }
  });

  it("prints the stage answers inline, which is the point of this document", () => {
    const lesson = TRIAL_LESSONS.B2;
    const script = buildTutorScriptDocument(lesson).blocks.find(
      (block) => block.type === "script",
    );
    if (script?.type !== "script") throw new Error("expected script");
    expect(script.practice.answers).toEqual(lesson.stages[0]?.script.practice.answers);
    expect(script.say).toBe(lesson.stages[0]?.script.say);
    expect(script.ask).toBe(lesson.stages[0]?.script.ask);
    expect(script.ifStuck).toBe(lesson.stages[0]?.script.ifStuck);
  });

  it("opens with the playbook, not the content", () => {
    const lesson = TRIAL_LESSONS.C1;
    const blocks = buildTutorScriptDocument(lesson).blocks;
    expect(sectionTitles(blocks)).toEqual([
      "Opening",
      "What to have on screen",
      "Correction policy",
      "The lesson, stage by stage",
      "If they say yes",
    ]);
    const notes = blocks.filter((block) => block.type === "note");
    if (notes[0]?.type !== "note") throw new Error("expected opening note");
    expect(notes[0].text).toBe(lesson.playbook.opening);
  });

  it("names and labels itself as the tutor's own document", () => {
    const doc = buildTutorScriptDocument(TRIAL_LESSONS.B1);
    expect(doc.fileName.endsWith("-tutor")).toBe(true);
    expect(doc.meta.kind).toBe("Tutor script");
    expect(doc.fileName).not.toBe(buildStudentLessonDocument(TRIAL_LESSONS.B1).fileName);
  });
});

describe("homework document", () => {
  it("carries no answer field of any kind, for any exercise kind", () => {
    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      const homework = buildHomework(lesson);
      // Structural check first: the homework union is answer-free by shape, so
      // no `answer`/`correct`/`solution` key may survive anywhere in it — even
      // nested inside an object added later.
      const keys: string[] = [];
      const walk = (value: unknown, where: string): void => {
        if (Array.isArray(value)) {
          value.forEach((entry, index) => walk(entry, `${where}[${index}]`));
          return;
        }
        if (!value || typeof value !== "object") return;
        for (const [key, entry] of Object.entries(value)) {
          if (ANSWER_KEYS.includes(key)) keys.push(`${where}.${key}`);
          walk(entry, `${where}.${key}`);
        }
      };
      walk(homework, level);
      expect(keys, `${level} homework carries answer keys`).toEqual([]);

      // The serialised sheet must not contain a transform/writing answer either.
      // Gap answers are the exception only when the word is already printed in
      // the vocabulary table or grammar reminder on the same sheet.
      const text = JSON.stringify(buildHomeworkDocument(lesson).blocks);
      const taught = taughtText(lesson);
      homework.exercises.forEach((exercise, index) => {
        const n = index + 1;
        if (exercise.kind === "gap") {
          // Still a gap: the blank marker survives so the student must fill it.
          expect(exercise.prompt, `${level} ${n} lost its blank`).toContain("___");
          const source = lesson.exercises[index];
          const answer = source?.kind === "gap" ? source.answer : "";
          if (answer && !taught.includes(answer)) {
            expect(text, `${level} ${n} leaks the gap answer "${answer}"`).not.toContain(answer);
          }
        }
        if (exercise.kind === "transform") {
          const source = lesson.exercises[index];
          const answer = source?.kind === "transform" ? source.answer : "";
          expect(exercise).not.toHaveProperty("answer");
          if (answer && !taught.includes(answer)) {
            expect(text, `${level} ${n} leaks the transform answer "${answer}"`).not.toContain(answer);
          }
        }
        if (exercise.kind === "match") {
          // Pairs are gone entirely: the student gets two independent banks.
          const source = lesson.exercises[index];
          const pairs = source?.kind === "match" ? source.pairs : [];
          expect(exercise).not.toHaveProperty("pairs");
          expect(exercise.left).toEqual(pairs.map((pair) => pair[0]));
          expect([...exercise.right].sort()).toEqual(pairs.map((pair) => pair[1]).sort());
        }
      });
    }
  });

  /*
   * What is *not* guaranteed by design: `toHomeworkExercise` copies
   * `choice.options` in lesson order. The sheet therefore relies on the lesson
   * author varying where the correct option sits — the ordering carries no
   * signal, but it is not shuffled away either. These assertions pin that
   * property (spread + not fixed at any single index) rather than claiming a
   * shuffle that does not exist, so a lesson rewrite that parks every answer at
   * index 1 fails here instead of shipping a guessable worksheet.
   */
  it("never parks the correct choice at one fixed index", () => {
    const indices: number[] = [];
    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      const homework = buildHomework(lesson);
      homework.exercises.forEach((exercise, index) => {
        if (exercise.kind !== "choice") return;
        const source = lesson.exercises[index];
        expect(source?.kind).toBe("choice");
        if (source?.kind !== "choice") return;
        // Options are carried verbatim, so the answer index is still meaningful
        // — check it against the lesson, not against a guess.
        expect(exercise.options, `${level} ${index + 1} options changed`).toEqual(source.options);
        indices.push(source.answer);
        // The correct option must be one of the options and the sheet must not
        // mark it: no position hint, no asterisk, no trailing "✓".
        expect(source.answer, `${level} ${index + 1} answer index out of range`).toBeGreaterThanOrEqual(0);
        expect(source.answer).toBeLessThan(source.options.length);
      });
    }
    expect(indices.length, "no choice exercises to verify").toBeGreaterThan(0);
    // Ordering alone must not identify the answer: at least two distinct
    // positions are used across the library.
    expect(new Set(indices).size, `choice answers all sit at index ${indices.join(",")}`).toBeGreaterThan(1);
  });

  it("shuffles the match right column so left order is not the answer", () => {
    let checked = 0;
    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      const homework = buildHomework(lesson);
      homework.exercises.forEach((exercise, index) => {
        if (exercise.kind !== "match") return;
        const source = lesson.exercises[index];
        if (source?.kind !== "match") return;
        checked += 1;
        const expected = source.pairs.map((pair) => pair[1]);
        // Same multiset, different order: the words are all there, the mapping
        // is not. A 1:1 alignment would hand the student the whole exercise.
        expect([...exercise.right].sort()).toEqual([...expected].sort());
        expect(
          exercise.right,
          `${level} match ${index + 1} still reads as the answer`,
        ).not.toEqual(expected);
      });
    }
    expect(checked, "no match exercises to verify").toBeGreaterThan(0);
  });

  it("leaks nothing and keeps the six levels covered", () => {
    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      const doc = buildHomeworkDocument(lesson);
      const text = flatten(doc.blocks);
      for (const exercise of lesson.exercises) {
        if (exercise.kind === "gap") {
          expect(text, `${level} gap answer`).not.toContain(`"answer":"${exercise.answer}"`);
        }
      }
      expect(doc.blocks.some((block) => block.type === "answers")).toBe(false);
      // The writing task is the production task restated: it names no answer,
      // it asks for one. Asserted explicitly because `production.model` is the
      // model answer the student lesson prints, and it must not travel here.
      const writing = doc.blocks.find((block) => block.type === "writing");
      if (writing?.type !== "writing") throw new Error(`expected writing at ${level}`);
      expect(writing.instruction).toContain(lesson.production.writtenInstruction);
      expect(text, `${level} leaks the production model answer`).not.toContain(lesson.production.model);
    }
  });

  it("writes the writing task for a student alone, not for the tutor to say", () => {
    // The sheet is read at home, with no tutor and no clock. The spoken forms
    // carry three defects: the two addressee verbs (`tell me`, `give me`), the
    // notes ban, and a time limit. Ban the phrases, not the word "minute":
    // C2's task asks for a minute for the public record (meeting minutes), which
    // is the lesson's own subject, not a countdown.
    const spoken = ["tell me", "give me", "no notes"];
    const timed =
      /\b(?:one|two|three|four|five|ten|\d+)\s+minutes?\b|\bin (?:a|one) minute\b|\bminute limit\b/;

    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      const writing = buildHomeworkDocument(lesson).blocks.find(
        (block) => block.type === "writing",
      );
      if (writing?.type !== "writing") throw new Error(`expected writing at ${level}`);

      const lower = writing.instruction.toLowerCase();
      for (const phrase of spoken) {
        expect(lower, `${level} writing task still says "${phrase}"`).not.toContain(phrase);
      }
      expect(lower, `${level} writing task still sets a time limit`).not.toMatch(timed);
      // The spoken prompt says "tell me" by design, so a copy-paste of it onto
      // the sheet must not be able to pass.
      expect(
        writing.instruction,
        `${level} writing task is the spoken instruction verbatim`,
      ).not.toBe(lesson.production.instruction);
      expect(writing.instruction).toContain(lesson.production.writtenInstruction);
    }
  });

  it("uses a student-facing title block with name and date", () => {
    const doc = buildHomeworkDocument(TRIAL_LESSONS.A1);
    const meta = doc.blocks.find((block) => block.type === "meta");
    if (meta?.type !== "meta") throw new Error("expected meta");
    expect(meta.items).toEqual(["Name:", "Date:"]);
  });

  it("states the level on the sheet so the student knows where they are", () => {
    const doc = buildHomeworkDocument(TRIAL_LESSONS.B1);
    const subtitle = doc.blocks[1];
    if (subtitle?.type !== "subtitle") throw new Error("expected subtitle");
    expect(subtitle.text).toContain("B1");
  });

  it("keeps the vocabulary, because the writing task depends on it", () => {
    const doc = buildHomeworkDocument(TRIAL_LESSONS.A2);
    const table = doc.blocks.find((block) => block.type === "vocabTable");
    if (table?.type !== "vocabTable") throw new Error("expected table");
    expect(table.rows).toHaveLength(TRIAL_LESSONS.A2.vocab.length);
  });

  it("ends with a writing task and ruled lines", () => {
    const doc = buildHomeworkDocument(TRIAL_LESSONS.C1);
    const writing = doc.blocks.find((block) => block.type === "writing");
    if (writing?.type !== "writing") throw new Error("expected writing");
    expect(writing.support.length).toBeGreaterThan(0);
    expect(writing.lines).toBeGreaterThan(writing.support.length - 1);
  });

  it("is deterministic", () => {
    const a = buildHomeworkDocument(TRIAL_LESSONS.B2);
    const b = buildHomeworkDocument(TRIAL_LESSONS.B2);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("names the file as homework", () => {
    const doc = buildHomeworkDocument(TRIAL_LESSONS.A1);
    expect(doc.fileName.endsWith("-homework")).toBe(true);
    expect(buildHomeworkDocument(TRIAL_LESSONS.A1).meta.kind).toBe("Homework");
  });
});

describe("document model invariants", () => {
  const builders = [
    buildStudentLessonDocument,
    buildTutorScriptDocument,
    buildHomeworkDocument,
  ];

  it("never emits an empty text block", () => {
    for (const level of CEFR_LEVELS) {
      for (const build of builders) {
        for (const block of build(TRIAL_LESSONS[level]).blocks) {
          if (block.type === "title" || block.type === "subtitle" || block.type === "paragraph" || block.type === "note" || block.type === "objective") {
            expect(block.text.trim().length, `${level} ${block.type}`).toBeGreaterThan(0);
          }
          if (block.type === "section") {
            expect(block.title.trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("gives every document its own file name and label", () => {
    for (const level of CEFR_LEVELS) {
      const names = builders.map((build) => build(TRIAL_LESSONS[level]).fileName);
      expect(new Set(names).size, `${level} file names collide`).toBe(builders.length);
      const kinds = builders.map((build) => build(TRIAL_LESSONS[level]).meta.kind);
      expect(new Set(kinds).size, `${level} kinds collide`).toBe(builders.length);
    }
  });

  it("only references real CEFR levels in metadata", () => {
    for (const level of CEFR_LEVELS) {
      for (const build of builders) {
        expect(build(TRIAL_LESSONS[level]).meta.level).toBe(level);
      }
    }
  });
});
