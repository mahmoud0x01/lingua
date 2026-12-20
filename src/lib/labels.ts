import type {
  CEFRLevel,
  MaterialStatus,
  PlanModuleStatus,
  SessionStatus,
  StudentStatus,
  TrialStatus,
} from "@/types";

export type PillTone = "ok" | "warn" | "danger" | "brand" | "info" | "neutral";

/** Status pill classes exactly as measured in the reference frame. */
export const PILL_TONE_CLASS: Record<PillTone, string> = {
  ok: "bg-[#1a932e2e] text-[#1a932e]",
  warn: "bg-[#e2b1332e] text-[#dfa510]",
  danger: "bg-[#ee201c2e] text-[#ee201c]",
  brand: "bg-[#e65f2b2e] text-[#e65f2b]",
  info: "bg-[#2b5ce61a] text-[#2b5ce6]",
  neutral: "bg-[#06060614] text-[#4a4a4a]",
};

/** Solid hex counterparts used by rings, gauges and chart marks. */
export const PILL_TONE_HEX: Record<PillTone, string> = {
  ok: "#1a932e",
  warn: "#e5ae21",
  danger: "#ee201c",
  brand: "#e65f2b",
  info: "#2b5ce6",
  neutral: "#8a8a8a",
};

export const STUDENT_STATUS_META: Record<
  StudentStatus,
  { label: string; tone: PillTone }
> = {
  completed: { label: "Completed", tone: "ok" },
  behind: { label: "Delayed", tone: "warn" },
  at_risk: { label: "At risk", tone: "danger" },
  on_track: { label: "On track", tone: "brand" },
};

export const STUDENT_STATUS_ORDER: StudentStatus[] = [
  "on_track",
  "behind",
  "at_risk",
  "completed",
];

export const TRIAL_STATUS_META: Record<
  TrialStatus,
  { label: string; tone: PillTone }
> = {
  scheduled: { label: "Scheduled", tone: "info" },
  completed: { label: "Follow up", tone: "warn" },
  converted: { label: "Converted", tone: "ok" },
  lost: { label: "Lost", tone: "danger" },
};

export const MATERIAL_STATUS_META: Record<
  MaterialStatus,
  { label: string; tone: PillTone }
> = {
  todo: { label: "To prepare", tone: "danger" },
  in_progress: { label: "In progress", tone: "brand" },
  ready: { label: "Ready", tone: "ok" },
};

export const SESSION_STATUS_META: Record<
  SessionStatus,
  { label: string; tone: PillTone }
> = {
  scheduled: { label: "Scheduled", tone: "info" },
  completed: { label: "Completed", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "danger" },
  no_show: { label: "No-show", tone: "warn" },
};

export const PLAN_MODULE_STATUS_META: Record<
  PlanModuleStatus,
  { label: string; tone: PillTone }
> = {
  done: { label: "Done", tone: "ok" },
  current: { label: "In progress", tone: "brand" },
  upcoming: { label: "Upcoming", tone: "neutral" },
};

export const CEFR_META: Record<
  CEFRLevel,
  { name: string; bg: string; ink: string; blurb: string }
> = {
  A1: {
    name: "Beginner",
    bg: "#d398e7",
    ink: "#2b1531",
    blurb: "First words, introductions and everyday survival English.",
  },
  A2: {
    name: "Elementary",
    bg: "#e89271",
    ink: "#3a1a0d",
    blurb: "Simple routines, past events and short exchanges.",
  },
  B1: {
    name: "Intermediate",
    bg: "#70a1e5",
    ink: "#0d2140",
    blurb: "Hold a conversation, explain opinions and handle travel.",
  },
  B2: {
    name: "Upper-Intermediate",
    bg: "#f0c274",
    ink: "#3a2a0b",
    blurb: "Argue a case fluently and follow complex texts.",
  },
  C1: {
    name: "Advanced",
    bg: "#9fd3a8",
    ink: "#0f2a15",
    blurb: "Flexible, precise English for work and study.",
  },
  C2: {
    name: "Proficient",
    bg: "#b7b7f2",
    ink: "#151538",
    blurb: "Near-native nuance, style and implicit meaning.",
  },
};

export const AVATAR_TINTS = [
  "#d398e7",
  "#e89271",
  "#70a1e5",
  "#f0c274",
  "#9fd3a8",
  "#f0a6a0",
  "#c9b6f2",
  "#8fd3cf",
];

export const SKILL_COLORS: Record<string, string> = {
  Speaking: "#e65f2b",
  Listening: "#70a1e5",
  Reading: "#1a932e",
  Writing: "#2b5ce6",
  Grammar: "#d398e7",
  Vocabulary: "#dfa510",
};
