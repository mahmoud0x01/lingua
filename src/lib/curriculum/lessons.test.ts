import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

  it("does not put every correct choice answer in the same slot", () => {
    // A lesson now carries one or two choice items, so "vary inside one
    // lesson" is impossible to satisfy honestly. The real risk is library-wide:
    // if every correct option sits at index 2, a student who never reads the
    // options still scores, and the exercises stop measuring anything.
    const correct = CEFR_LEVELS.flatMap((level) =>
      TRIAL_LESSONS[level].exercises.flatMap((exercise) =>
        exercise.kind === "choice" ? [exercise.answer] : [],
      ),
    );
    expect(correct.length).toBeGreaterThan(0);
    expect(new Set(correct).size, `all choice answers share one slot: ${correct}`).toBeGreaterThan(
      1,
    );
  });

  describe.each(lessons)("%s lesson", (level, lesson: TrialLesson) => {
    it("does not repeat one choice answer slot inside the lesson", () => {
      // The library-wide check above is satisfied by two levels agreeing and
      // the rest differing, so a single lesson can still put both of its
      // correct options in the same slot. Two items in a row answered at index
      // 1 teaches the student to pick the second option and stop reading.
      const slots = lesson.exercises.flatMap((exercise) =>
        exercise.kind === "choice" ? [exercise.answer] : [],
      );
      if (slots.length < 2) return;
      expect(new Set(slots).size, `${level} repeats choice slot ${slots}`).toBe(slots.length);
    });

    it("has a real title and promise", () => {
      expect(lesson.level).toBe(level);
      expect(lesson.title.trim().length).toBeGreaterThan(3);
      expect(lesson.promise.trim().length).toBeGreaterThan(20);
      expect(lesson.promise.endsWith(".")).toBe(true);
    });

    it("has a plausible duration", () => {
      // Twenty minutes, fixed. A trial longer than this stops sampling the
      // teaching and starts giving away the paid lesson.
      expect(lesson.durationMin).toBe(20);
    });

    it("teaches a usable vocabulary set for twenty minutes", () => {
      // Eight is enough for a real point if the chunks carry prepositions;
      // ten is the ceiling, because a set the student cannot revisit in one
      // half-hour review is a set they will not learn.
      expect(lesson.vocab.length).toBeGreaterThanOrEqual(8);
      expect(lesson.vocab.length).toBeLessThanOrEqual(10);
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
      // Six lines is a story; four is an example. A 20-minute trial still
      // needs the student to hear the target grammar used by someone else
      // before producing it.
      expect(lesson.dialogue.lines.length).toBeGreaterThanOrEqual(6);
      expect(lesson.dialogue.lines.length).toBeLessThanOrEqual(10);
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

    it("has exactly four exercises across at least three kinds", () => {
      // Four, not six: the worksheet is the follow-up to a 20-minute call, so
      // it has to be finishable in one sitting. Three kinds is the floor
      // because a single kind turns practice into a pattern the student can
      // complete without reading.
      expect(lesson.exercises).toHaveLength(4);
      const kinds = new Set(lesson.exercises.map((exercise) => exercise.kind));
      expect(kinds.size).toBeGreaterThanOrEqual(3);
    });

    it("spends real teaching time, because 20 minutes is the whole sample", () => {
      // Twenty minutes of *teaching*, not twenty minutes of conversation. The
      // stage plan is what proves the difference, so it is asserted below.
      expect(lesson.durationMin).toBe(20);
    });

    it("plans its stages so the minutes add up to the lesson", () => {
      // A plan whose stages do not sum to the stated length is the fastest way
      // for a tutor to discover the material is fiction mid-call.
      const total = lesson.stages.reduce((sum, stage) => sum + stage.minutes, 0);
      expect(total).toBe(lesson.durationMin);
      // Four phases: warm-up, presentation, production, wrap. Five or more
      // cannot fit twenty minutes without one of them becoming a mention.
      expect(lesson.stages.length).toBeGreaterThanOrEqual(4);
      expect(lesson.stages.length).toBeLessThanOrEqual(5);
      for (const stage of lesson.stages) {
        expect(stage.name.trim().length).toBeGreaterThan(0);
        expect(stage.minutes).toBeGreaterThan(0);
        expect(stage.objective?.trim().length ?? 0, `objective: ${stage.name}`).toBeGreaterThan(20);
        expect(stage.studentTask?.trim().length ?? 0, `studentTask: ${stage.name}`).toBeGreaterThan(
          20,
        );
      }
    });

    it("carries the learner layer: objectives, solo tasks, worked examples and self-check", () => {
      expect(lesson.objective?.trim().length ?? 0, "lesson objective").toBeGreaterThan(20);
      for (const stage of lesson.stages) {
        const example = stage.script.practice.example;
        expect(example, `practice example: ${stage.name}`).toBeDefined();
        if (!example) continue;
        expect(example.item.trim().length, `example item: ${stage.name}`).toBeGreaterThan(0);
        expect(example.answer.trim().length, `example answer: ${stage.name}`).toBeGreaterThan(0);
        expect(example.why.trim().length, `example why: ${stage.name}`).toBeGreaterThan(10);
      }
      for (const exercise of lesson.exercises) {
        const example = exercise.example;
        expect(example, `exercise example: ${exercise.kind}`).toBeDefined();
        if (!example) continue;
        expect(example.item.trim().length).toBeGreaterThan(0);
        expect(example.answer.trim().length).toBeGreaterThan(0);
        expect(example.why.trim().length).toBeGreaterThan(10);
        expect(exercise.hint?.trim().length ?? 0, `hint: ${exercise.kind}`).toBeGreaterThan(0);
      }
      const check = lesson.wrapUp.selfCheck;
      expect(check?.length, "selfCheck").toBeGreaterThanOrEqual(3);
      expect(check?.length, "selfCheck").toBeLessThanOrEqual(4);
      for (const question of check ?? []) {
        expect(question.toLowerCase().startsWith("can you "), `selfCheck: ${question}`).toBe(true);
        expect(question.trim().endsWith("?")).toBe(true);
      }
    });

    it("gives every stage something the tutor can actually say out loud", () => {
      // A stage plan describes the activity; it is not speakable with a student
      // listening. The whole trial-call playbook rests on this layer, so a
      // missing or lazy script is a silent regression to an unusable sheet.
      for (const stage of lesson.stages) {
        const { say, ask, ifStuck } = stage.script;
        expect(say.trim().length, `say: ${stage.name}`).toBeGreaterThan(40);
        expect(ifStuck.trim().length, `ifStuck: ${stage.name}`).toBeGreaterThan(20);

        // Exactly one question: a tutor reading a list of three under pressure
        // picks one at random and loses the thread.
        expect(ask.trim().endsWith("?"), `ask ends with ?: ${stage.name}`).toBe(true);
        expect((ask.match(/\?/g) ?? []).length, `ask: ${stage.name}`).toBe(1);

        // The fallback has to be a different, easier move — not the same
        // instruction restated, which is what a hurried author produces.
        expect(ifStuck, `ifStuck differs from say: ${stage.name}`).not.toBe(say);

        // Third person in the speakable layer means the activity description
        // leaked into the script.
        for (const line of [say, ask, ifStuck]) {
          expect(line, `stage ${stage.name} is written to the tutor, not the student`).not.toMatch(
            /\bthe student\b/i,
          );
        }
      }
    });

    it("makes every stage teachable, not just describable", () => {
      // `say` opens the stage; these two carry the actual teaching and the
      // check that it landed. Without them the tutor has an activity and no
      // lesson, which is the failure this whole layer exists to prevent.
      for (const stage of lesson.stages) {
        const { explain, practice } = stage.script;

        expect(explain.length, `explain: ${stage.name}`).toBeGreaterThanOrEqual(2);
        expect(explain.length, `explain: ${stage.name}`).toBeLessThanOrEqual(4);
        for (const point of explain) {
          // A one-word point is a heading, not something to say out loud.
          expect(point.trim().length, `explain point: ${stage.name}`).toBeGreaterThan(30);
          expect(point, `explain is written to the tutor: ${stage.name}`).not.toMatch(
            /\bthe student\b/i,
          );
        }

        expect(practice.instruction.trim().length, `instruction: ${stage.name}`).toBeGreaterThan(
          15,
        );
        // Three is the minimum that shows a pattern; five is the most a
        // student will attempt aloud before the stage needs to move on.
        expect(practice.items.length, `items: ${stage.name}`).toBeGreaterThanOrEqual(3);
        expect(practice.items.length, `items: ${stage.name}`).toBeLessThanOrEqual(5);
        // The key is indexed against the items. A mismatch shows the tutor an
        // answer for a question the student was never asked.
        expect(
          practice.answers.length,
          `answers do not line up with items: ${stage.name}`,
        ).toBe(practice.items.length);
        for (const answer of practice.answers) {
          expect(answer.trim().length, `answer: ${stage.name}`).toBeGreaterThan(0);
        }
      }
    });

    it("scripts the call's opening, close and correction policy", () => {
      const { opening, closing, correction, onScreen } = lesson.playbook;
      // Long enough to be the literal first thing said, rather than "Hi, so…".
      expect(opening.trim().length, "opening").toBeGreaterThan(80);
      expect(closing.trim().length, "closing").toBeGreaterThan(100);
      // The policy has to decide both what to correct and what to leave.
      expect(correction.trim().length, "correction").toBeGreaterThan(80);
      expect(onScreen.length, "onScreen").toBeGreaterThanOrEqual(2);
      expect(onScreen.length, "onScreen").toBeLessThanOrEqual(4);
      for (const item of onScreen) {
        expect(item.trim().length).toBeGreaterThan(0);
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
      // `name` is optional: a point may be carried by its guidance alone.
      if (lesson.pronunciation.name !== undefined) {
        expect(lesson.pronunciation.name.trim().length).toBeGreaterThan(0);
      }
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

    it("has a non-empty transform answer when the lesson carries one", () => {
      for (const exercise of lesson.exercises) {
        if (exercise.kind !== "transform") continue;
        expect(exercise.answer.trim().length).toBeGreaterThan(0);
      }
    });

    it("produces a homework sheet with no answers on it", () => {
      const homework = buildHomework(lesson);
      expect(homework.exercises).toHaveLength(lesson.exercises.length);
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

  it("keeps inline emphasis balanced across every authored string", () => {
    // `**phrase**` is the only inline markup the renderers parse; a stray or
    // unclosed marker would print literally in the PDF, and the glyph coverage
    // check would never notice because `*` exists in Roboto. Walk the raw
    // lesson rather than the rendered document so a marker in a tutor-only
    // field (which the student PDF never prints) is caught too.
    const texts: { where: string; text: string }[] = [];
    const walk = (value: unknown, where: string): void => {
      if (typeof value === "string") {
        texts.push({ where, text: value });
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((entry, index) => walk(entry, `${where}[${index}]`));
        return;
      }
      if (value && typeof value === "object") {
        for (const [key, entry] of Object.entries(value)) walk(entry, `${where}.${key}`);
      }
    };
    for (const [level, lesson] of lessons) walk(lesson, level);

    for (const { where, text } of texts) {
      const leftover = text.replace(/\*\*[^*]+\*\*/g, "");
      expect(leftover, `${where} has unbalanced emphasis: "${text}"`).not.toContain("*");
    }
  });

  it("keeps the authoring standard describing the lesson that actually ships", () => {
    // AUTHORING.md is binding: the next author reads it instead of the tests.
    // When the format was cut from 45 minutes to 20, the doc still said 45,
    // twelve words and six exercises for a while — every one of those numbers
    // would have failed the assertions above. Pinning the doc to the code is
    // the only way that drift cannot happen silently again.
    const doc = readFileSync(
      resolve(__dirname, "lessons/AUTHORING.md"),
      "utf8",
    );
    const sample = TRIAL_LESSONS.B1;

    expect(doc).toContain(`\`durationMin\` is **${sample.durationMin}**`);
    expect(doc).toContain(`exactly **${sample.exercises.length}**`);
    expect(doc).toContain(`**${sample.vocab.length}** items`);
    expect(doc).toContain(`**${sample.dialogue.lines.length}** lines`);
    expect(doc, "the old 45-minute contract is still in the doc").not.toContain(
      "`durationMin` is **45**",
    );
  });
});
