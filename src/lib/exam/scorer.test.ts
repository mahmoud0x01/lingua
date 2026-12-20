import { describe, expect, it } from "vitest";
import {
  earnedFor,
  gradeExam,
  isCorrect,
  levelBreakdown,
  placement,
  rangeFor,
  scoreSpeaking,
} from "./scorer";
import { drawPaper } from "./paper";
import { SPEAKING_PROMPTS } from "./bank/speaking";
import type { ExamQuestion } from "./types";
import type { AnswerMap } from "./types";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const paper = drawPaper(12345);

/** Every answer on `questions`, right or wrong, as the candidate would record it. */
function answersFor(questions: ExamQuestion[], isRight: (q: ExamQuestion) => boolean): AnswerMap {
  const map: AnswerMap = {};
  for (const q of questions) {
    if (!isRight(q)) {
      map[q.id] = q.kind === "match" ? {} : -1;
      continue;
    }
    map[q.id] =
      q.kind === "match"
        ? Object.fromEntries(q.pairs.map((pair, index) => [String(index), pair.right]))
        : q.answer;
  }
  return map;
}

const perfect = answersFor(paper.questions, () => true);
const empty: AnswerMap = {};

const grammar = paper.questions.filter((q) => q.section === "grammar");
const matching = paper.questions.filter((q) => q.section === "matching")[0];
const mistake = paper.questions.find((q) => q.section === "mistake")!;

/* ------------------------------------------------------------------ */
/* Marking                                                             */
/* ------------------------------------------------------------------ */

describe("isCorrect", () => {
  it("marks an unanswered question wrong rather than guessing", () => {
    const q = grammar[0];
    expect(isCorrect(q, undefined)).toBe(false);
    expect(isCorrect(q, q.kind === "match" ? {} : q.answer)).toBe(true);
  });

  it("requires every pair of a match to be aligned", () => {
    const partial = Object.fromEntries(
      matching.kind === "match"
        ? matching.pairs.slice(0, -1).map((pair, index) => [String(index), pair.right])
        : [],
    );
    expect(isCorrect(matching, partial)).toBe(false);
  });
});

describe("earnedFor", () => {
  it("gives partial credit for a partly matched question", () => {
    if (matching.kind !== "match") throw new Error("matching slot is not a match question");
    const halves = Object.fromEntries(
      matching.pairs.slice(0, 2).map((pair, index) => [String(index), pair.right]),
    );
    // 2 of 5 pairs on a 5-point item.
    expect(earnedFor(matching, halves)).toBeCloseTo((2 / 5) * (matching.points ?? 1), 5);
  });

  it("scores a one-word sentence mistake as a single point", () => {
    if (mistake.kind !== "mistake") throw new Error("mistake slot is not a mistake question");
    expect(earnedFor(mistake, mistake.answer)).toBe(1);
    expect(earnedFor(mistake, mistake.answer === 0 ? 1 : 0)).toBe(0);
  });
});

/* ------------------------------------------------------------------ */
/* Speaking                                                            */
/* ------------------------------------------------------------------ */

describe("scoreSpeaking", () => {
  it("scores silence as zero instead of guessing", () => {
    expect(scoreSpeaking("").pct).toBe(0);
    expect(scoreSpeaking("   ").pct).toBe(0);
  });

  it("does not reward reciting two words perfectly", () => {
    const words = SPEAKING_PROMPTS[0].text.split(" ").slice(0, 2).join(" ");
    expect(scoreSpeaking(words).pct).toBeLessThan(30);
  });

  it("scores a faithful reading highly", () => {
    expect(scoreSpeaking(SPEAKING_PROMPTS[0].text).pct).toBeGreaterThanOrEqual(90);
  });

  it("tolerates the recogniser dropping a word but not reordering the passage", () => {
    const words = SPEAKING_PROMPTS[0].text.split(" ");
    const dropped = [...words.slice(0, 4), ...words.slice(5)].join(" ");
    const reversed = [...words].reverse().join(" ");
    expect(scoreSpeaking(dropped).pct).toBeGreaterThan(80);
    expect(scoreSpeaking(reversed).pct).toBeLessThan(scoreSpeaking(dropped).pct);
  });
});

/* ------------------------------------------------------------------ */
/* Placement                                                           */
/* ------------------------------------------------------------------ */

describe("placement", () => {
  it("places a full paper at the top, then drops a step for a silent answer", () => {
    // Everything right reaches C2; a silent recording can only pull it down.
    expect(placement(perfect, 95, paper.questions).level).toBe("C2");
    expect(placement(perfect, 0, paper.questions).level).toBe("C1");
    expect(placement(perfect, 19, paper.questions).level).toBe("C1");
  });

  it("places an empty paper at the lowest level", () => {
    expect(placement(empty, 0, paper.questions).level).toBe("A1");
  });

  it("stops the ladder at the first level that is not reached", () => {
    const onlyA1 = answersFor(paper.questions, (q) => q.level === "A1");
    expect(placement(onlyA1, 90, paper.questions).level).toBe("A1");
  });

  it("refuses to place someone high when they skipped the easier items", () => {
    const onlyTop = answersFor(paper.questions, (q) => q.level === "C1");
    expect(placement(onlyTop, 90, paper.questions).level).toBe("A1");
  });

  it("never lets speaking raise the placement", () => {
    const onlyA2 = answersFor(paper.questions, (q) => q.level === "A2");
    expect(placement(onlyA2, 100, paper.questions).level).toBe(
      placement(onlyA2, 0, paper.questions).level,
    );
  });

  it("keeps confidence inside its documented bounds", () => {
    for (const map of [perfect, empty, answersFor(paper.questions, (q) => q.level === "B1")]) {
      const { confidence } = placement(map, 50, paper.questions);
      expect(confidence).toBeGreaterThanOrEqual(0.2);
      expect(confidence).toBeLessThanOrEqual(0.97);
    }
  });

  it("holds the same verdict for every level mix a paper can produce", () => {
    // Rotation must not change how hard the exam is: ten different draws of the
    // same blueprint, graded identically, must all agree.
    const levels = [95, 0, 60].map((speaking) =>
      Array.from({ length: 10 }, (_, seed) => {
        const drawn = drawPaper(seed);
        const answers = answersFor(drawn.questions, () => true);
        return placement(answers, speaking, drawn.questions).level;
      }),
    );
    for (const set of levels) expect(new Set(set).size).toBe(1);
  });
});

describe("levelBreakdown", () => {
  it("reports a zero accuracy for a level with nothing answered", () => {
    const stats = levelBreakdown(empty, paper.questions);
    expect(stats.every((stat) => stat.accuracy === 0)).toBe(true);
    // Every level is measured by the blueprint, which is what makes the
    // ladder rule enforceable at all.
    expect(stats.every((stat) => stat.available > 0)).toBe(true);
  });
});

describe("rangeFor", () => {
  it("clamps the band at the ends of the ladder", () => {
    expect(rangeFor("A1")).toEqual({ low: "A1", high: "A2" });
    expect(rangeFor("C2")).toEqual({ low: "C1", high: "C2" });
    expect(rangeFor("B1")).toEqual({ low: "A2", high: "B2" });
  });
});

/* ------------------------------------------------------------------ */
/* The finished result                                                 */
/* ------------------------------------------------------------------ */

describe("gradeExam", () => {
  const base = {
    name: "  Maya  ",
    questions: paper.questions,
    answers: perfect,
    transcript: SPEAKING_PROMPTS[0].text,
    speakingPromptId: SPEAKING_PROMPTS[0].id,
    durationSec: 1187.6,
  };

  it("is deterministic for the same answers", () => {
    const now = new Date("2026-06-01T10:00:00Z");
    const a = gradeExam({ ...base, now, id: "x" });
    const b = gradeExam({ ...base, now, id: "x" });
    expect(a).toEqual(b);
  });

  it("returns every section with a bounded percentage", () => {
    const result = gradeExam({ ...base, answers: empty, transcript: "" });
    expect(result.sections).toHaveLength(8);
    for (const section of result.sections) {
      expect(section.pct).toBeGreaterThanOrEqual(0);
      expect(section.pct).toBeLessThanOrEqual(100);
      expect(Number.isFinite(section.earned)).toBe(true);
    }
    expect(result.overallPct).toBe(0);
  });

  it("trims the name and rounds the duration", () => {
    const result = gradeExam(base);
    expect(result.name).toBe("Maya");
    expect(result.durationSec).toBe(1188);
  });

  it("names the highest level as the strongest area on a tied paper", () => {
    const result = gradeExam(base);
    expect(result.notes.some((note) => note.includes("C2"))).toBe(true);
  });

  it("explains a zero speaking score rather than hiding it", () => {
    const result = gradeExam({ ...base, transcript: "" });
    expect(result.notes.some((note) => /Речь не распознана/.test(note))).toBe(true);
  });

  it("words every note in Russian", () => {
    const result = gradeExam(base);
    expect(result.notes.length).toBeGreaterThan(0);
    expect(result.notes.every((note) => /[А-Яа-яЁё]/.test(note))).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* Rotation                                                            */
/* ------------------------------------------------------------------ */

describe("drawPaper", () => {
  it("rebuilds the same paper from the same seed", () => {
    const a = drawPaper(99).questions.map((q) => q.id);
    const b = drawPaper(99).questions.map((q) => q.id);
    expect(a).toEqual(b);
  });

  it("gives two candidates different questions", () => {
    const a = new Set(drawPaper(1).questions.map((q) => q.id));
    const b = drawPaper(2).questions.map((q) => q.id);
    expect(b.filter((id) => !a.has(id)).length).toBeGreaterThan(8);
  });

  it("never repeats a question inside one paper", () => {
    for (let seed = 0; seed < 40; seed += 1) {
      const ids = drawPaper(seed).questions.map((q) => q.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("never shows the same drawing twice", () => {
    for (let seed = 0; seed < 40; seed += 1) {
      const arts = drawPaper(seed).questions.flatMap((q) =>
        q.kind === "picture" ? [q.art] : [],
      );
      expect(new Set(arts).size).toBe(arts.length);
    }
  });

  it("keeps each section's level mix identical on every draw", () => {
    // The blueprint, not luck, must decide difficulty. Matching is excluded
    // because its set is chosen whole (B1 or B2), which is a property of the
    // set rather than of a slot.
    const mixFor = (seed: number) => {
      const drawn = drawPaper(seed);
      return Object.fromEntries(
        (Object.keys(drawn.bySection) as (keyof typeof drawn.bySection)[])
          .filter((id) => id !== "matching")
          .map((id) => [
            id,
            drawn.bySection[id].map((q) => q.level).join(","),
          ]),
      );
    };
    const reference = mixFor(0);
    for (let seed = 1; seed < 40; seed += 1) {
      expect(mixFor(seed)).toEqual(reference);
    }
    // And that mix has to touch every band, or the ladder cannot climb.
    const levels = new Set(drawPaper(0).questions.map((q) => q.level));
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
      expect(levels.has(level as never)).toBe(true);
    }
  });

  it("only asks about recordings it actually plays", () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const drawn = drawPaper(seed);
      const trackIds = new Set(drawn.tracks.map((t) => t.id));
      for (const q of drawn.bySection.listening) {
        if (q.kind === "listen") expect(trackIds.has(q.track)).toBe(true);
      }
    }
  });
});
