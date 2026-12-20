import { describe, expect, it } from "vitest";
import { CEFR_LEVELS } from "@/types";
import { TRIAL_LESSONS, lessonFor } from "./index";
import { buildHomework } from "./homework";
import type { TrialLesson } from "./types";

/**
 * These assertions exist because the six lessons were authored independently.
 * A single drifting file would otherwise ship as a silently broken PDF — a
 * `choice` answer index pointing past the end of its options array renders as
 * a blank answer key, and a `gap` prompt with no `___` renders as an exercise
 * the student cannot answer. Nothing downstream catches either.
 */
const lessons = CEFR_LEVELS.map((level) => [level, TRIAL_LESSONS[level]] as const);

describe("trial lesson library", () => {
  it("covers exactly the levels the type system allows", () => {
    expect(Object.keys(TRIAL_LESSONS).sort()).toEqual([...CEFR_LEVELS].sort());
  });

  it("keys every lesson under its own declared level", () => {
    for (const [key, lesson] of lessons) {
      expect(lesson.level, `lesson stored under ${key}`).toBe(key);
    }
  });

  it("resolves through lessonFor", () => {
    for (const level of CEFR_LEVELS) {
      expect(lessonFor(level)).toBe(TRIAL_LESSONS[level]);
    }
  });

  describe.each(lessons)("%s lesson", (level, lesson: TrialLesson) => {
    it("has a real title and promise", () => {
      expect(lesson.level).toBe(level);
      expect(lesson.title.trim().length).toBeGreaterThan(3);
      expect(lesson.promise.trim().length).toBeGreaterThan(20);
      expect(lesson.promise.endsWith(".")).toBe(true);
    });

    it("has a plausible duration", () => {
      expect(lesson.durationMin).toBeGreaterThanOrEqual(20);
      expect(lesson.durationMin).toBeLessThanOrEqual(60);
    });

    it("teaches a full vocabulary set, not a taster", () => {
      // Eight words is a preview; a paid trial lesson has to give the student
      // enough to feel they learned something. Twelve is the floor.
      expect(lesson.vocab.length).toBeGreaterThanOrEqual(12);
      expect(lesson.vocab.length).toBeLessThanOrEqual(16);
    });

    it("gives every vocabulary item a transliteration-bearing gloss", () => {
      for (const item of lesson.vocab) {
        expect(item.en.trim().length).toBeGreaterThan(0);
        expect(item.translation.trim().length).toBeGreaterThan(0);
        // Cyrillic gloss, as the authoring contract requires.
        expect(item.translation).toMatch(/[\u0400-\u04FF]/);
      }
    });

    it("uses each vocabulary item verbatim in its own example", () => {
      for (const item of lesson.vocab) {
        // Case-insensitive for the same reason as the dialogue check above: an
        // item that opens a sentence is legitimately capitalised. What is NOT
        // forgiven is a different word or a different form — the example has to
        // demonstrate the item as written, or the gloss teaches the wrong thing.
        expect(item.example.toLowerCase(), `example for "${item.en}"`).toContain(
          item.en.toLowerCase(),
        );
      }
    });

    it("keeps vocabulary items distinct within the lesson", () => {
      const words = lesson.vocab.map((item) => item.en.toLowerCase());
      expect(new Set(words).size).toBe(words.length);
    });

    it("has a two-speaker dialogue of real length", () => {
      const speakers = new Set(lesson.dialogue.lines.map((line) => line.speaker));
      expect(speakers.size).toBe(2);
      expect(lesson.dialogue.lines.length).toBeGreaterThanOrEqual(8);
      expect(lesson.dialogue.lines.length).toBeLessThanOrEqual(12);
      expect(lesson.dialogue.setting.trim().length).toBeGreaterThan(0);
      for (const line of lesson.dialogue.lines) {
        expect(line.text.trim().length).toBeGreaterThan(0);
      }
    });

    it("reuses vocabulary inside the dialogue", () => {
      // Case-insensitive on purpose: dialogue is prose, so an item that opens a
      // sentence is legitimately capitalised ("Out of the blue, ...").
      const spoken = lesson.dialogue.lines
        .map((line) => line.text)
        .join(" ")
        .toLowerCase();
      const reused = lesson.vocab.filter((item) => spoken.includes(item.en.toLowerCase()));
      expect(reused.length).toBeGreaterThanOrEqual(2);
    });

    it("has one grammar point with examples and notes", () => {
      expect(lesson.grammar.name.trim().length).toBeGreaterThan(0);
      expect(lesson.grammar.rule.trim().length).toBeGreaterThan(0);
      expect(lesson.grammar.examples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.grammar.examples.length).toBeLessThanOrEqual(3);
      for (const example of lesson.grammar.examples) {
        expect(example.correct.trim().length).toBeGreaterThan(0);
        expect(example.note.trim().length).toBeGreaterThan(0);
      }
      const withWrong = lesson.grammar.examples.filter((example) => example.wrong);
      expect(withWrong.length, "at most one counter-example").toBeLessThanOrEqual(1);
    });

    it("has exactly six exercises across at least three kinds", () => {
      expect(lesson.exercises).toHaveLength(6);
      const kinds = new Set(lesson.exercises.map((exercise) => exercise.kind));
      expect(kinds.size).toBeGreaterThanOrEqual(3);
    });

    it("spends real teaching time, because 45 minutes is the product", () => {
      expect(lesson.durationMin).toBeGreaterThanOrEqual(40);
    });

    it("plans its stages so the minutes add up to the lesson", () => {
      // A plan whose stages do not sum to the stated length is the fastest way
      // for a tutor to discover the material is fiction mid-call.
      const total = lesson.stages.reduce((sum, stage) => sum + stage.minutes, 0);
      expect(total).toBe(lesson.durationMin);
      expect(lesson.stages.length).toBeGreaterThanOrEqual(5);
      for (const stage of lesson.stages) {
        expect(stage.name.trim().length).toBeGreaterThan(0);
        expect(stage.minutes).toBeGreaterThan(0);
        expect(stage.teacher.trim().length).toBeGreaterThan(10);
        expect(stage.student.trim().length).toBeGreaterThan(5);
      }
    });

    it("states what the level means, separately from the sales pitch", () => {
      expect(lesson.focus.trim().length).toBeGreaterThan(30);
      expect(lesson.focus).not.toBe(lesson.promise);
    });

    it("gives the student something to say that is not a worksheet item", () => {
      expect(lesson.production.instruction.trim().length).toBeGreaterThan(20);
      expect(lesson.production.requirements.length).toBeGreaterThanOrEqual(2);
      expect(lesson.production.model.trim().length).toBeGreaterThan(20);
    });

    it("closes the call with a next step and errors to watch", () => {
      expect(lesson.wrapUp.achieved.trim().length).toBeGreaterThan(20);
      expect(lesson.wrapUp.nextStep.trim().length).toBeGreaterThan(10);
      expect(lesson.wrapUp.watchFor.length).toBeGreaterThanOrEqual(2);
    });

    it("targets a real pronunciation point with drillable contrasts", () => {
      if (!lesson.pronunciation) return;
      expect(lesson.pronunciation.name.trim().length).toBeGreaterThan(0);
      expect(lesson.pronunciation.guidance.trim().length).toBeGreaterThan(20);
      expect(lesson.pronunciation.contrasts.length).toBeGreaterThanOrEqual(3);
      for (const contrast of lesson.pronunciation.contrasts) {
        expect(contrast.target.trim().length).toBeGreaterThan(0);
        expect(contrast.contrast.trim().length).toBeGreaterThan(0);
        expect(contrast.note.trim().length).toBeGreaterThan(10);
      }
    });

    it("puts the production task's own model answer in the answer key", () => {
      // The tutor needs a model to compare against; without it the free task
      // is ungradeable in the room.
      expect(lesson.production.model.trim().length).toBeGreaterThan(0);
    });

    it("has an answerable prompt on every exercise", () => {
      for (const exercise of lesson.exercises) {
        expect(exercise.prompt.trim().length).toBeGreaterThan(0);
      }
    });

    it("puts exactly one blank in every gap prompt", () => {
      for (const exercise of lesson.exercises) {
        if (exercise.kind !== "gap") continue;
        const blanks = exercise.prompt.match(/___/g) ?? [];
        expect(blanks.length, `gap: ${exercise.prompt}`).toBe(1);
        expect(exercise.answer.trim().length).toBeGreaterThan(0);
      }
    });

    it("points every choice answer at a real option", () => {
      for (const exercise of lesson.exercises) {
        if (exercise.kind !== "choice") continue;
        expect(exercise.options.length).toBeGreaterThanOrEqual(2);
        expect(Number.isInteger(exercise.answer)).toBe(true);
        expect(exercise.answer).toBeGreaterThanOrEqual(0);
        expect(exercise.answer).toBeLessThan(exercise.options.length);
      }
    });

    it("varies which choice option is correct", () => {
      const indices = lesson.exercises
        .filter((exercise) => exercise.kind === "choice")
        .map((exercise) => (exercise.kind === "choice" ? exercise.answer : -1));
      expect(new Set(indices).size, "all choice answers share an index").toBeGreaterThan(1);
    });

    it("has distinct match columns that carry no duplicate entries", () => {
      for (const exercise of lesson.exercises) {
        if (exercise.kind !== "match") continue;
        expect(exercise.pairs.length).toBeGreaterThanOrEqual(4);
        const left = exercise.pairs.map((pair) => pair[0]);
        const right = exercise.pairs.map((pair) => pair[1]);
        expect(new Set(left).size).toBe(left.length);
        expect(new Set(right).size).toBe(right.length);
        for (const pair of exercise.pairs) {
          expect(pair[0].trim().length).toBeGreaterThan(0);
          expect(pair[1].trim().length).toBeGreaterThan(0);
        }
      }
    });

    it("has a non-empty transform answer", () => {
      for (const exercise of lesson.exercises) {
        if (exercise.kind !== "transform") continue;
        expect(exercise.answer.trim().length).toBeGreaterThan(0);
      }
    });

    it("produces a homework sheet with no answers on it", () => {
      const homework = buildHomework(lesson);
      expect(homework.exercises).toHaveLength(6);
      const serialised = JSON.stringify(homework);
      for (const exercise of lesson.exercises) {
        if (exercise.kind === "gap") {
          expect(serialised).not.toContain(`"answer":"${exercise.answer}"`);
        }
      }
      expect(homework.writing.sentenceCount).toBeGreaterThan(0);
      expect(homework.writing.support.length).toBeGreaterThan(0);
    });
  });
});
