import type { ExamResult } from "./lib/exam/types";

export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const PROGRAMMES = [
  "General English",
  "Business English",
  "Conversation",
  "Exam prep (IELTS)",
  "Kids & Teens",
] as const;
export type Programme = (typeof PROGRAMMES)[number];

/** Mirrors the four status colours from the reference dashboard. */
export type StudentStatus = "on_track" | "behind" | "at_risk" | "completed";
export const STUDENT_STATUSES: StudentStatus[] = [
  "on_track",
  "behind",
  "at_risk",
  "completed",
];

export interface Student {
  id: string;
  name: string;
  email: string;
  phone?: string;
  programme: Programme;
  startLevel: CEFRLevel;
  currentLevel: CEFRLevel;
  targetLevel: CEFRLevel;
  status: StudentStatus;
  hourlyRate: number;
  weeklyHours: number;
  /** YYYY-MM-DD */
  startDate: string;
  goals: string;
  notes?: string;
  weakPoints: string[];
  strongPoints: string[];
  /** avatar tint */
  color: string;
  /** 0–100, kept in sync with the linked study plan */
  progress: number;
  planId?: string;
  /** ISO timestamp */
  createdAt: string;
}

export type StudentInput = Omit<
  Student,
  "id" | "createdAt" | "planId" | "progress"
> & { progress?: number };

export type SessionStatus = "scheduled" | "completed" | "cancelled" | "no_show";

export const SKILL_FOCUS = [
  "Speaking",
  "Listening",
  "Reading",
  "Writing",
  "Grammar",
  "Vocabulary",
] as const;
export type SkillFocus = (typeof SKILL_FOCUS)[number];

export interface Session {
  id: string;
  studentId: string;
  /** local datetime: YYYY-MM-DDTHH:mm */
  startsAt: string;
  durationMin: number;
  topic: string;
  skillFocus: SkillFocus;
  status: SessionStatus;
  notes?: string;
}
export type SessionInput = Omit<Session, "id">;

export const PAYMENT_METHODS = [
  "Cash",
  "Bank transfer",
  "Card",
  "Wise",
  "PayPal",
  "Other",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Payment {
  id: string;
  studentId: string;
  /** YYYY-MM-DD */
  date: string;
  amount: number;
  method: PaymentMethod;
  /** lesson hours bought with this payment */
  hoursPurchased?: number;
  note?: string;
}
export type PaymentInput = Omit<Payment, "id">;

export type TrialStatus = "scheduled" | "completed" | "converted" | "lost";
export const TRIAL_STATUSES: TrialStatus[] = [
  "scheduled",
  "completed",
  "converted",
  "lost",
];

export interface Trial {
  id: string;
  name: string;
  email?: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm (24h) */
  time?: string;
  status: TrialStatus;
  level?: CEFRLevel;
  source?: string;
  notes?: string;
  convertedStudentId?: string;
}
export type TrialInput = Omit<Trial, "id" | "convertedStudentId">;

export type MaterialStatus = "todo" | "in_progress" | "ready";
export const MATERIAL_STATUSES: MaterialStatus[] = [
  "todo",
  "in_progress",
  "ready",
];

export const MATERIAL_TYPES = [
  "Worksheet",
  "Slides",
  "Audio",
  "Video",
  "Article",
  "Exercise",
  "Test",
  "Game",
] as const;
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export interface Material {
  id: string;
  studentId: string;
  title: string;
  type: MaterialType;
  status: MaterialStatus;
  /** YYYY-MM-DD */
  dueDate: string;
  link?: string;
  notes?: string;
}
export type MaterialInput = Omit<Material, "id">;

export type PlanModuleStatus = "done" | "current" | "upcoming";
export type PlanSource = "entrance-test" | "manual";

export interface PlanModule {
  id: string;
  title: string;
  focus: string;
  weeks: number;
  outcomes: string[];
  status: PlanModuleStatus;
}

export interface StudyPlan {
  id: string;
  studentId?: string;
  studentName: string;
  startLevel: CEFRLevel;
  targetLevel: CEFRLevel;
  weeklyHours: number;
  totalWeeks: number;
  totalHours: number;
  weakPoints: string[];
  strongPoints: string[];
  summary: string;
  modules: PlanModule[];
  generatedAt: string;
  source: PlanSource;
}

export interface PlanInput {
  studentName: string;
  studentId?: string;
  startLevel: CEFRLevel;
  weeklyHours: number;
  weakPoints: string[];
  strongPoints: string[];
  /** free-form notes from the entrance test or the tutor */
  notes?: string;
  source?: PlanSource;
}

export interface Settings {
  tutorName: string;
  tutorRole: string;
  studioName: string;
  email: string;
  currency: "USD" | "EUR" | "GBP" | "AED" | "EGP";
  defaultHourlyRate: number;
  weeklyTargetHours: number;
  monthlyHoursTarget: number;
  monthlyRevenueTarget: number;
  studentCapacity: number;
  apiKey: string;
  keyCreatedAt: string;
}

export interface AppState {
  version: 1;
  students: Student[];
  sessions: Session[];
  payments: Payment[];
  trials: Trial[];
  materials: Material[];
  plans: StudyPlan[];
  /** completed entrance-test papers, newest first */
  examResults: ExamResult[];
  settings: Settings;
}

export interface TrialSummary {
  total: number;
  scheduled: number;
  delivered: number;
  converted: number;
  lost: number;
  followUp: number;
  conversionRate: number;
}
