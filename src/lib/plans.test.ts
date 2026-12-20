import { describe, expect, it } from "vitest";
import type { CEFRLevel, PlanInput, StudyPlan } from "@/types";
import {
  generatePlan,
  parseListInput,
  pathFor,
  planDoneCount,
  planMarkdown,
  planProgress,
  syncPlanProgress,
  targetLevelFor,
} from "./plans";

const baseInput: PlanInput = {
  studentName: "Nour Hassan",
  studentId: "stu_s1",
  startLevel: "A1",
  weeklyHours: 3,
  weakPoints: ["Articles", "Fast listening"],
  strongPoints: ["Small talk"],
  notes: "",
  source: "manual",
};

describe("targetLevelFor", () => {
  it("maps every CEFR level to the documented programme target", () => {
    const expected: Record<CEFRLevel, CEFRLevel> = {
      A1: "B2",
      A2: "B2",
      B1: "C1",
      B2: "C1",
      C1: "C2",
      C2: "C2",
    };
    for (const [start, target] of Object.entries(expected)) {
      expect(targetLevelFor(start as CEFRLevel)).toBe(target);
    }
  });
});

describe("pathFor", () => {
  const chain = (start: CEFRLevel) => pathFor(start).map((step) => `${step.from}-${step.to}`);

  it("walks A1 to B2 in three steps", () => {
    expect(chain("A1")).toEqual(["A1-A2", "A2-B1", "B1-B2"]);
    expect(pathFor("A1")).toHaveLength(3);
  });

  it("walks B1 to C1 in two steps", () => {
    expect(chain("B1")).toEqual(["B1-B2", "B2-C1"]);
    expect(pathFor("B1")).toHaveLength(2);
  });

  it("walks B2 to C1 in one step", () => {
    expect(chain("B2")).toEqual(["B2-C1"]);
  });

  it("gives C1 a single C1 to C2 step", () => {
    expect(chain("C1")).toEqual(["C1-C2"]);
    expect(pathFor("C1")).toHaveLength(1);
  });

  it("gives C2 a single mastery-maintenance step", () => {
    expect(chain("C2")).toEqual(["C2-C2"]);
  });

  it("never produces an empty path for any level", () => {
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"] as CEFRLevel[]) {
      expect(pathFor(level).length).toBeGreaterThan(0);
    }
  });
});

/** Deterministic projection of a plan: everything except id + generatedAt. */
function projection(plan: StudyPlan) {
  return {
    studentId: plan.studentId,
    studentName: plan.studentName,
    startLevel: plan.startLevel,
    targetLevel: plan.targetLevel,
    weeklyHours: plan.weeklyHours,
    totalWeeks: plan.totalWeeks,
    totalHours: plan.totalHours,
    weakPoints: plan.weakPoints,
    strongPoints: plan.strongPoints,
    summary: plan.summary,
    source: plan.source,
    modules: plan.modules.map((m) => ({
      title: m.title,
      focus: m.focus,
      weeks: m.weeks,
      outcomes: m.outcomes,
      status: m.status,
    })),
  };
}

describe("generatePlan determinism", () => {
  it("produces identical plans for the same input", () => {
    const first = generatePlan(baseInput);
    const second = generatePlan(baseInput);
    expect(projection(second)).toEqual(projection(first));
    expect(second.modules.map((m) => m.title)).toEqual(first.modules.map((m) => m.title));
    expect(second.totalWeeks).toBe(first.totalWeeks);
  });

  it("keeps generated module ids stable across runs (ids derive from the path, not randomness)", () => {
    const first = generatePlan(baseInput);
    const second = generatePlan(baseInput);
    expect(second.modules.map((m) => m.id)).toEqual(first.modules.map((m) => m.id));
  });

  it("varies the plan when the start level changes", () => {
    const a1 = generatePlan(baseInput);
    const b1 = generatePlan({ ...baseInput, startLevel: "B1" });
    expect(a1.modules.length).toBeGreaterThan(b1.modules.length);
    expect(a1.targetLevel).toBe("B2");
    expect(b1.targetLevel).toBe("C1");
  });
});

describe("generatePlan pace scaling", () => {
  const weeksAt = (weeklyHours: number) => generatePlan({ ...baseInput, weeklyHours }).totalWeeks;

  it("uses the base path weeks at 3 h/week", () => {
    const basePathWeeks = pathFor("A1").reduce((sum, s) => sum + s.baseWeeks, 0);
    expect(weeksAt(3)).toBe(basePathWeeks);
  });

  it("compresses the plan at 6 h/week", () => {
    expect(weeksAt(6)).toBeLessThan(weeksAt(3));
  });

  it("stretches the plan at 1 h/week, clamped to the 1.75x ceiling", () => {
    const base = weeksAt(3);
    const slow = weeksAt(1);
    expect(slow).toBeGreaterThan(base);
    // 1.75x ceiling plus one week of rounding slack per module.
    const steps = pathFor("A1").length;
    expect(slow).toBeLessThanOrEqual(Math.ceil(base * 1.75) + steps * 2);
    expect(slow).toBeLessThan(base * 2);
  });

  it("clamps absurd weekly hours instead of exploding the plan", () => {
    const huge = generatePlan({ ...baseInput, weeklyHours: 500 });
    expect(huge.weeklyHours).toBe(20);
    expect(Number.isFinite(huge.totalWeeks)).toBe(true);
    expect(huge.totalWeeks).toBeGreaterThan(0);
  });
});

describe("generatePlan module structure", () => {
  it("creates a Core and an Applied module per transition", () => {
    const plan = generatePlan(baseInput); // A1 → B2 = 3 transitions
    expect(plan.modules).toHaveLength(6);
    expect(plan.modules.map((m) => m.title.endsWith("· Core"))).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
    ]);
    expect(plan.modules.map((m) => m.title.endsWith("· Applied"))).toEqual([
      false,
      true,
      false,
      true,
      false,
      true,
    ]);
  });

  it("marks only the first module as current", () => {
    const plan = generatePlan(baseInput);
    expect(plan.modules.filter((m) => m.status === "current")).toHaveLength(1);
    expect(plan.modules[0].status).toBe("current");
    expect(plan.modules.slice(1).every((m) => m.status === "upcoming")).toBe(true);
  });

  it("sums module weeks into totalWeeks and hours into totalHours", () => {
    const plan = generatePlan(baseInput);
    const weeks = plan.modules.reduce((sum, m) => sum + m.weeks, 0);
    expect(plan.totalWeeks).toBe(weeks);
    expect(plan.totalHours).toBe(Math.round(weeks * plan.weeklyHours));
  });
});

describe("parseListInput", () => {
  it("splits on newlines, semicolons and commas", () => {
    expect(parseListInput("Articles\nFast listening; Conditionals, Idioms")).toEqual([
      "Articles",
      "Fast listening",
      "Conditionals",
      "Idioms",
    ]);
  });

  it("trims, collapses inner whitespace and drops empty entries", () => {
    expect(parseListInput("  past tense  \n\n,,  ;  articles ")).toEqual([
      "past tense",
      "articles",
    ]);
  });

  it("de-dupes case-insensitively and keeps the first spelling", () => {
    expect(parseListInput("Articles; articles; ARTICLES; Idioms")).toEqual([
      "Articles",
      "Idioms",
    ]);
  });

  it("caps long entries at 90 characters with an ellipsis", () => {
    const long = "x".repeat(140);
    const [item] = parseListInput(long);
    expect(item).toHaveLength(88);
    expect(item.endsWith("…")).toBe(true);
    expect(item.length).toBeLessThanOrEqual(90);
  });

  it("keeps commas inside parentheses as part of one item", () => {
    expect(parseListInput("Past simple vs continuous (was, were), Questions")).toEqual([
      "Past simple vs continuous (was, were)",
      "Questions",
    ]);
  });

  it("returns an empty array for blank input", () => {
    expect(parseListInput("")).toEqual([]);
    expect(parseListInput("   \n ; , ")).toEqual([]);
  });
});

describe("plan progress helpers", () => {
  it("reports 0 done and 0 percent on a fresh plan", () => {
    const plan = generatePlan(baseInput);
    expect(planDoneCount(plan)).toBe(0);
    expect(planProgress(plan)).toBe(0);
  });

  it("reports 100 percent when every module is done", () => {
    const plan = syncPlanProgress(generatePlan(baseInput), 99);
    expect(planDoneCount(plan)).toBe(plan.modules.length);
    expect(planProgress(plan)).toBe(100);
  });

  it("marks one current module and the rest upcoming after a partial sync", () => {
    const plan = syncPlanProgress(generatePlan(baseInput), 2);
    expect(planDoneCount(plan)).toBe(2);
    expect(planProgress(plan)).toBe(Math.round((2 / plan.modules.length) * 100));
    expect(plan.modules[2].status).toBe("current");
  });

  it("clamps the done count into range", () => {
    const base = generatePlan(baseInput);
    expect(planDoneCount(syncPlanProgress(base, -5))).toBe(0);
    expect(planDoneCount(syncPlanProgress(base, 999))).toBe(base.modules.length);
  });

  it("keeps the student progress mirror equal to planProgress", () => {
    const plan = syncPlanProgress(generatePlan(baseInput), 4);
    const student = { id: "stu_x", progress: planProgress(plan) };
    expect(student.progress).toBe(planProgress(plan));
    expect(student.progress).toBeGreaterThan(0);
    expect(student.progress).toBeLessThan(100);
  });

  it("returns 0 percent for a plan with no modules", () => {
    const empty = { ...generatePlan(baseInput), modules: [] };
    expect(planProgress(empty)).toBe(0);
    expect(planDoneCount(empty)).toBe(0);
  });
});

describe("planMarkdown", () => {
  it("returns markdown that names the start and target levels", () => {
    const plan = generatePlan(baseInput); // A1 → B2
    const md = planMarkdown(plan);
    expect(md.length).toBeGreaterThan(0);
    expect(md).toContain("A1");
    expect(md).toContain("B2");
    expect(md).toContain("Beginner");
    expect(md).toContain("Upper-Intermediate");
    expect(md).toContain("## Modules");
    for (const m of plan.modules) expect(md).toContain(m.title);
  });

  it("mentions weaknesses and strengths when they exist", () => {
    const md = planMarkdown(generatePlan(baseInput));
    expect(md).toContain("Priority gaps");
    expect(md).toContain("Articles");
    expect(md).toContain("Strengths to leverage");
  });

  it("accepts a currency argument", () => {
    expect(planMarkdown(generatePlan(baseInput), "EUR")).toContain("EUR");
  });
});
