import type { CEFRLevel, PlanInput, PlanModule, StudyPlan } from "@/types";
import { CEFR_LEVELS } from "@/types";
import { CEFR_META } from "./labels";
import { clamp, uid } from "./format";

interface TransitionSpec {
  from: CEFRLevel;
  to: CEFRLevel;
  title: string;
  baseWeeks: number;
  themes: [string, string, string];
  canDo: [string, string];
  production: [string, string];
}

const TRANSITIONS: Record<string, TransitionSpec> = {
  "A1-A2": {
    from: "A1",
    to: "A2",
    title: "Foundations",
    baseWeeks: 10,
    themes: [
      "Everyday introductions, personal information & polite requests",
      "Present tenses, questions & basic connectors",
      "Routines, shopping, directions & short messages",
    ],
    canDo: [
      "Introduce yourself and others, ask and answer simple questions about daily life",
      "Handle everyday transactions and describe people, places and routines",
    ],
    production: [
      "A 60-second spoken self-introduction, recorded and reviewed",
      "A short personal email plus a role-played shop or café exchange",
    ],
  },
  "A2-B1": {
    from: "A2",
    to: "B1",
    title: "Building independence",
    baseWeeks: 12,
    themes: [
      "Past & future narratives: telling stories that hold together",
      "Opinions, comparisons & everyday problem solving",
      "Real-life listening and transactional speaking",
    ],
    canDo: [
      "Tell a clear story about past experiences and plans",
      "Give reasons for opinions and deal with most everyday situations",
    ],
    production: [
      "A 2-minute story about a memorable trip",
      "A problem-solving call: changing a booking or asking for help",
    ],
  },
  "B1-B2": {
    from: "B1",
    to: "B2",
    title: "Fluency & argument",
    baseWeeks: 14,
    themes: [
      "Complex conditionals, passive voice & discourse connectors",
      "Structured opinions: agreeing, hedging and disagreeing politely",
      "Extended listening, reading between the lines & clear email writing",
    ],
    canDo: [
      "Take a position and defend it with examples and counterpoints",
      "Follow extended speech and produce well-organised written texts",
    ],
    production: [
      "A 3-minute structured opinion talk with Q&A",
      "A formal complaint or proposal email of 150–180 words",
    ],
  },
  "B2-C1": {
    from: "B2",
    to: "C1",
    title: "Precision & influence",
    baseWeeks: 16,
    themes: [
      "Nuanced argument, hedging & persuasive structure",
      "Idiomatic, register-aware speaking for work and study",
      "Dense texts, synthesis & persuasive writing",
    ],
    canDo: [
      "Express ideas fluently and spontaneously without obvious searching for words",
      "Use language flexibly for social, academic and professional purposes",
    ],
    production: [
      "A 5-minute persuasive presentation with rebuttal practice",
      "A 250-word argument essay with a counterargument and synthesis",
    ],
  },
  "C1-C2": {
    from: "C1",
    to: "C2",
    title: "Mastery & style",
    baseWeeks: 14,
    themes: [
      "Rhetoric, irony & implicit meaning",
      "Register, humour, idiom & cultural nuance",
      "Long-form argument and editorial writing",
    ],
    canDo: [
      "Understand virtually everything heard or read, including subtle humour and tone",
      "Summarise and reconstruct arguments from different sources coherently",
    ],
    production: [
      "A 6-minute debate on an abstract question",
      "An editorial-style essay of 300–350 words",
    ],
  },
  "C2-C2": {
    from: "C2",
    to: "C2",
    title: "Mastery maintenance",
    baseWeeks: 8,
    themes: [
      "Precision clinic: collocation, connotation & idiom",
      "Spontaneous debate, humour & cultural subtext",
      "Stylistic editing of long-form writing",
    ],
    canDo: [
      "Sustain near-native accuracy across unfamiliar topics",
      "Adapt tone and style deliberately to audience and purpose",
    ],
    production: [
      "A 6-minute unscripted debate with feedback",
      "An edited 350-word op-ed with tracked revisions",
    ],
  },
};

/**
 * Program target rule from the tutor's brief:
 * A1/A2 → B2 · B1/B2 → C1 · C1/C2 → C2.
 */
export function targetLevelFor(start: CEFRLevel): CEFRLevel {
  if (start === "A1" || start === "A2") return "B2";
  if (start === "B1" || start === "B2") return "C1";
  return "C2";
}

export function levelIndex(level: CEFRLevel): number {
  return CEFR_LEVELS.indexOf(level);
}

/** Ordered transitions from a start level to the program target. */
export function pathFor(start: CEFRLevel): TransitionSpec[] {
  const target = targetLevelFor(start);
  if (start === "C2") return [TRANSITIONS["C2-C2"]];
  const steps: TransitionSpec[] = [];
  for (let i = levelIndex(start); i < levelIndex(target); i++) {
    const key = `${CEFR_LEVELS[i]}-${CEFR_LEVELS[i + 1]}`;
    const spec = TRANSITIONS[key];
    if (spec) steps.push(spec);
  }
  return steps;
}

export function levelPathLabel(start: CEFRLevel, target?: CEFRLevel): string {
  const t = target ?? targetLevelFor(start);
  return `${start} → ${t}`;
}

export function cleanList(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const item = raw.trim().replace(/\s+/g, " ");
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item.length > 90 ? `${item.slice(0, 87).trimEnd()}…` : item);
  }
  return out;
}

/** Splits a textarea / comma-separated entrance-test field into list items. */
export function parseListInput(value: string): string[] {
  return cleanList(value.split(/\n|;|,(?![^()]*\))/g));
}

function joinList(items: string[], max = 3): string {
  const shown = items.slice(0, max);
  if (shown.length === 0) return "";
  if (shown.length === 1) return shown[0];
  return `${shown.slice(0, -1).join("; ")}; and ${shown[shown.length - 1]}`;
}

/**
 * Deterministic study-plan generator.
 * Same input → same modules, titles, outcomes and durations (only id/timestamp differ).
 *
 * Rules:
 *  - A1/A2 → B2, B1/B2 → C1, C1/C2 → C2
 *  - each CEFR step becomes a Core module (input & accuracy) and an Applied module (production)
 *  - duration scales with weekly hours against a 3 h/week baseline (clamped 0.55–1.75×)
 *  - weak points from the entrance test are rotated across modules as diagnose/apply targets
 */
export function generatePlan(input: PlanInput): StudyPlan {
  const start = input.startLevel;
  const target = targetLevelFor(start);
  const weeklyHours = clamp(Number(input.weeklyHours) || 2, 1, 20);
  const weakPoints = cleanList(input.weakPoints);
  const strongPoints = cleanList(input.strongPoints);
  const pace = clamp(3 / weeklyHours, 0.55, 1.75);
  const steps = pathFor(start);
  const modules: PlanModule[] = [];
  let cursor = 0;

  for (const step of steps) {
    const stepWeeks = Math.max(4, Math.round(step.baseWeeks * pace));
    const coreWeeks = Math.max(2, Math.round(stepWeeks * 0.55));
    const appliedWeeks = Math.max(2, stepWeeks - coreWeeks);
    const pairKey = `${step.from}-${step.to}`;

    // Core module
    {
      const i = modules.length;
      const weak = weakPoints.length ? weakPoints[cursor % weakPoints.length] : null;
      const weakNext =
        weakPoints.length > 1 ? weakPoints[(cursor + 1) % weakPoints.length] : null;
      const outcomes = [
        `Diagnose & drill: ${weak ?? step.themes[1]}`,
        `Can-do: ${step.canDo[0]}`,
        weakNext
          ? `Weekly checkpoint: ${weakNext}`
          : `Weekly checkpoint: ${step.themes[1]}`,
      ];
      if (i === 0 && strongPoints.length > 0) {
        outcomes.push(`Leverage strength: ${strongPoints[0]}`);
      }
      modules.push({
        id: `${pairKey}-core-${i + 1}`,
        title: `${step.from} → ${step.to} · Core`,
        focus: step.themes[0],
        weeks: coreWeeks,
        outcomes,
        status: i === 0 ? "current" : "upcoming",
      });
      cursor += 1;
    }

    // Applied module
    {
      const i = modules.length;
      const weak = weakPoints.length ? weakPoints[cursor % weakPoints.length] : null;
      modules.push({
        id: `${pairKey}-applied-${i + 1}`,
        title: `${step.from} → ${step.to} · Applied`,
        focus: step.themes[2],
        weeks: appliedWeeks,
        outcomes: [
          `Apply in production: ${weak ?? step.themes[2]}`,
          `Can-do: ${step.canDo[1]}`,
          `Deliver: ${step.production[1]}`,
        ],
        status: "upcoming",
      });
      cursor += 1;
    }
  }

  const totalWeeks = modules.reduce((sum, m) => sum + m.weeks, 0);
  const totalHours = Math.round(totalWeeks * weeklyHours);
  const name = input.studentName.trim() || "This student";
  const weakText =
    weakPoints.length > 0
      ? `Priority gaps: ${joinList(weakPoints)}.`
      : "No entrance-test gaps were supplied, so week one starts with a short diagnostic.";
  const strongText =
    strongPoints.length > 0
      ? ` Strengths to lean on: ${joinList(strongPoints)}.`
      : "";
  const testNote = input.notes?.trim() ? ` Tutor note: ${input.notes.trim()}` : "";

  const summary = `${name} starts at ${start} (${CEFR_META[start].name}) and is projected to reach ${target} in about ${totalWeeks} weeks — ${totalHours} guided hours at ${weeklyHours} h/week. ${weakText}${strongText}${testNote}`;

  return {
    id: uid("plan"),
    studentId: input.studentId,
    studentName: name,
    startLevel: start,
    targetLevel: target,
    weeklyHours,
    totalWeeks,
    totalHours,
    weakPoints,
    strongPoints,
    summary,
    modules,
    generatedAt: new Date().toISOString(),
    source: input.source ?? "manual",
  };
}

/** Marks the first `doneCount` modules as done, the next as current, the rest upcoming. */
export function syncPlanProgress(plan: StudyPlan, doneCount: number): StudyPlan {
  const total = plan.modules.length;
  const done = clamp(Math.round(doneCount), 0, total);
  return {
    ...plan,
    modules: plan.modules.map((m, i) => ({
      ...m,
      status: i < done ? "done" : i === done && done < total ? "current" : "upcoming",
    })),
  };
}

export function planDoneCount(plan: StudyPlan): number {
  return plan.modules.filter((m) => m.status === "done").length;
}

export function planProgress(plan: StudyPlan): number {
  if (plan.modules.length === 0) return 0;
  return Math.round((planDoneCount(plan) / plan.modules.length) * 100);
}

export function planMarkdown(plan: StudyPlan, currency = "USD"): string {
  const lines: string[] = [];
  lines.push(`# Study plan — ${plan.studentName}`);
  lines.push("");
  lines.push(
    `**Path:** ${plan.startLevel} (${CEFR_META[plan.startLevel].name}) → ${plan.targetLevel} (${CEFR_META[plan.targetLevel].name})`,
  );
  lines.push(
    `**Duration:** ${plan.totalWeeks} weeks · ${plan.totalHours} guided hours · ${plan.weeklyHours} h/week`,
  );
  lines.push(
    `**Generated:** ${new Date(plan.generatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · source: ${plan.source === "entrance-test" ? "entrance test" : "manual intake"}`,
  );
  lines.push("");
  lines.push(`> ${plan.summary}`);
  lines.push("");
  if (plan.weakPoints.length) {
    lines.push("## Priority gaps (from the entrance test)");
    for (const w of plan.weakPoints) lines.push(`- ${w}`);
    lines.push("");
  }
  if (plan.strongPoints.length) {
    lines.push("## Strengths to leverage");
    for (const s of plan.strongPoints) lines.push(`- ${s}`);
    lines.push("");
  }
  lines.push("## Modules");
  const half = Math.max(1, Math.round(plan.weeklyHours / 2 / 0.5) * 0.5);
  lines.push(
    `Suggested rhythm: two sessions a week of ~${half}h each (${plan.weeklyHours} h/week total).`,
  );
  lines.push("");
  plan.modules.forEach((m, i) => {
    lines.push(
      `### ${i + 1}. ${m.title} — ${m.weeks} week${m.weeks === 1 ? "" : "s"} (${m.status === "done" ? "done" : m.status === "current" ? "in progress" : "upcoming"})`,
    );
    lines.push(`Focus: ${m.focus}`);
    for (const o of m.outcomes) lines.push(`- ${o}`);
    lines.push("");
  });
  lines.push(
    `Prepared with Lingua · ${plan.weeklyHours} h/week · billing at the student's agreed hourly rate (${currency}).`,
  );
  return lines.join("\n");
}
