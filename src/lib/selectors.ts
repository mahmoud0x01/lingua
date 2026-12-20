import type {
  AppState,
  CEFRLevel,
  Material,
  Payment,
  Session,
  Student,
  StudyPlan,
  Trial,
  TrialSummary,
} from "@/types";
import { CEFR_LEVELS } from "@/types";
import {
  addDays,
  isSameDay,
  monthKey,
  monthLong,
  monthShort,
  parseLocalDate,
  pctChange,
  startOfWeek,
  toISODate,
} from "./format";

export function getStudent(state: AppState, id: string | undefined): Student | undefined {
  return state.students.find((s) => s.id === id);
}

export function getPlanForStudent(state: AppState, studentId: string | undefined): StudyPlan | undefined {
  if (!studentId) return undefined;
  return state.plans.find((p) => p.studentId === studentId);
}

/* ------------------------------------------------------------------ */
/* Students & progress                                                 */
/* ------------------------------------------------------------------ */

export function statusCounts(students: Student[]): Record<Student["status"], number> {
  const counts = { on_track: 0, behind: 0, at_risk: 0, completed: 0 };
  for (const s of students) counts[s.status] += 1;
  return counts;
}

export function activeStudents(students: Student[]): Student[] {
  return students.filter((s) => s.status !== "completed");
}

export function averageProgress(students: Student[]): number {
  if (students.length === 0) return 0;
  return Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length);
}

export function cefrDistribution(students: Student[]): { level: CEFRLevel; count: number }[] {
  return CEFR_LEVELS.map((level) => ({
    level,
    count: students.filter((s) => s.currentLevel === level).length,
  }));
}

export function programmeDistribution(students: Student[]): { programme: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of students) map.set(s.programme, (map.get(s.programme) ?? 0) + 1);
  return [...map.entries()]
    .map(([programme, count]) => ({ programme, count }))
    .sort((a, b) => b.count - a.count);
}

/* ------------------------------------------------------------------ */
/* Sessions                                                            */
/* ------------------------------------------------------------------ */

export function sortSessionsByStart(sessions: Session[]): Session[] {
  return [...sessions].sort(
    (a, b) => parseLocalDate(a.startsAt).getTime() - parseLocalDate(b.startsAt).getTime(),
  );
}

export function nextSessionFor(
  state: AppState,
  studentId: string,
  now: Date = new Date(),
): Session | undefined {
  return sortSessionsByStart(
    state.sessions.filter(
      (s) =>
        s.studentId === studentId &&
        s.status === "scheduled" &&
        parseLocalDate(s.startsAt).getTime() >= now.getTime(),
    ),
  )[0];
}

export function sessionHours(session: Session): number {
  return session.status === "completed" ? session.durationMin / 60 : 0;
}

export interface HoursRange {
  studentId?: string;
  from?: Date;
  to?: Date;
}

/** Delivered (completed) teaching hours, optionally filtered by student and [from, to). */
export function deliveredHours(sessions: Session[], range: HoursRange = {}): number {
  let minutes = 0;
  for (const s of sessions) {
    if (s.status !== "completed") continue;
    if (range.studentId && s.studentId !== range.studentId) continue;
    const t = parseLocalDate(s.startsAt).getTime();
    if (range.from && t < range.from.getTime()) continue;
    if (range.to && t >= range.to.getTime()) continue;
    minutes += s.durationMin;
  }
  return Math.round((minutes / 60) * 10) / 10;
}

export function completedSessions(sessions: Session[], studentId?: string): Session[] {
  return sessions.filter((s) => s.status === "completed" && (!studentId || s.studentId === studentId));
}

export function upcomingSessions(state: AppState, now: Date = new Date(), days = 7): Session[] {
  const end = addDays(now, days).getTime();
  return sortSessionsByStart(
    state.sessions.filter((s) => {
      if (s.status !== "scheduled") return false;
      const t = parseLocalDate(s.startsAt).getTime();
      return t >= now.getTime() && t <= end;
    }),
  );
}

/** Sessions scheduled for the calendar day of `now`, ordered by time. */
export function todaySessions(state: AppState, now: Date = new Date()): Session[] {
  return sortSessionsByStart(
    state.sessions.filter((s) => isSameDay(parseLocalDate(s.startsAt), now)),
  );
}

/** Materials for this student that are not ready yet but due on/before the session day. */
export function pendingMaterialsFor(
  materials: Material[],
  studentId: string,
  onDate: Date,
): Material[] {
  const limit = toISODate(onDate);
  return materials.filter(
    (m) => m.studentId === studentId && m.status !== "ready" && m.dueDate <= limit,
  );
}

export interface WeekdayLoad {
  index: number; // 0 Mon … 6 Sun
  label: string;
  date: Date;
  iso: string;
  hours: number;
  sessions: Session[];
  isToday: boolean;
}

/** Teaching hours per weekday for the Monday-first week containing `now`. */
export function weeklyLoad(state: AppState, now: Date = new Date()): WeekdayLoad[] {
  const monday = startOfWeek(now);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return labels.map((label, i) => {
    const date = addDays(monday, i);
    const sessions = sortSessionsByStart(
      state.sessions.filter(
        (s) => s.status !== "cancelled" && isSameDay(parseLocalDate(s.startsAt), date),
      ),
    );
    const minutes = sessions.reduce((sum, s) => sum + s.durationMin, 0);
    return {
      index: i,
      label,
      date,
      iso: toISODate(date),
      hours: Math.round((minutes / 60) * 10) / 10,
      sessions,
      isToday: isSameDay(date, now),
    };
  });
}

/* ------------------------------------------------------------------ */
/* Payments                                                            */
/* ------------------------------------------------------------------ */

export function totalEarnings(payments: Payment[]): number {
  return Math.round(payments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
}

export function paymentsInRange(payments: Payment[], from: Date, to: Date): Payment[] {
  const a = from.getTime();
  const b = to.getTime();
  return payments.filter((p) => {
    const t = parseLocalDate(p.date).getTime();
    return t >= a && t < b;
  });
}

/** Rolling 30-day earnings compared with the prior 30 days. */
export function rollingEarnings(
  payments: Payment[],
  now: Date = new Date(),
): { current: number; previous: number; pct: number | null } {
  const current = totalEarnings(paymentsInRange(payments, addDays(now, -30), addDays(now, 1)));
  const previous = totalEarnings(paymentsInRange(payments, addDays(now, -60), addDays(now, -30)));
  return { current, previous, pct: pctChange(Math.round(current), Math.round(previous)) };
}

export interface MonthPoint {
  key: string; // YYYY-MM
  label: string; // "Jul"
  full: string; // "July 2026"
  total: number;
  payments: number;
  hours: number;
  sessions: number;
}

/** Monthly payment totals and delivered hours, oldest → newest, ending with the current month. */
export function monthlySeries(state: AppState, months = 6, now: Date = new Date()): MonthPoint[] {
  const out: MonthPoint[] = [];
  for (let m = months - 1; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const key = monthKey(d);
    const monthPayments = state.payments.filter((p) => monthKey(p.date) === key);
    const monthSessions = state.sessions.filter(
      (s) => s.status === "completed" && monthKey(s.startsAt) === key,
    );
    const minutes = monthSessions.reduce((sum, s) => sum + s.durationMin, 0);
    out.push({
      key,
      label: monthShort(key),
      full: monthLong(key),
      total: Math.round(totalEarnings(monthPayments)),
      payments: monthPayments.length,
      hours: Math.round((minutes / 60) * 10) / 10,
      sessions: monthSessions.length,
    });
  }
  return out;
}

export function paymentsForStudent(payments: Payment[], studentId: string): Payment[] {
  return [...payments]
    .filter((p) => p.studentId === studentId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function studentPaid(payments: Payment[], studentId: string): number {
  return totalEarnings(payments.filter((p) => p.studentId === studentId));
}

export function studentPurchasedHours(payments: Payment[], studentId: string): number {
  return payments
    .filter((p) => p.studentId === studentId)
    .reduce((sum, p) => sum + (p.hoursPurchased ?? 0), 0);
}

/** Hours paid for minus hours already delivered (can be negative when a package is due). */
export function studentBalanceHours(state: AppState, studentId: string): number {
  const purchased = studentPurchasedHours(state.payments, studentId);
  const delivered = deliveredHours(state.sessions, { studentId });
  return Math.round((purchased - delivered) * 10) / 10;
}

export function outstandingStudents(state: AppState): { student: Student; balance: number }[] {
  return state.students
    .map((student) => ({ student, balance: studentBalanceHours(state, student.id) }))
    .filter((row) => row.balance <= 2)
    .sort((a, b) => a.balance - b.balance);
}

/* ------------------------------------------------------------------ */
/* Trials                                                              */
/* ------------------------------------------------------------------ */

export function trialSummary(trials: Trial[]): TrialSummary {
  const scheduled = trials.filter((t) => t.status === "scheduled").length;
  const converted = trials.filter((t) => t.status === "converted").length;
  const lost = trials.filter((t) => t.status === "lost").length;
  const followUp = trials.filter((t) => t.status === "completed").length;
  const delivered = converted + lost + followUp;
  return {
    total: trials.length,
    scheduled,
    delivered,
    converted,
    lost,
    followUp,
    conversionRate: delivered > 0 ? Math.round((converted / delivered) * 100) : 0,
  };
}

export function trialsNeedingFollowUp(trials: Trial[]): Trial[] {
  return trials
    .filter((t) => t.status === "completed" || t.status === "scheduled")
    .sort((a, b) => a.date.localeCompare(b.date));
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

export function materialCounts(materials: Material[]): Record<Material["status"], number> {
  const counts = { todo: 0, in_progress: 0, ready: 0 };
  for (const m of materials) counts[m.status] += 1;
  return counts;
}

/**
 * Ready materials for the current window (today −3 → today +7) versus the
 * previous window (today −10 → today −4). Used for the "Materials" stat delta.
 */
export function materialsMomentum(
  materials: Material[],
  now: Date = new Date(),
): { current: number; previous: number; pct: number | null } {
  const toIso = (offset: number) => toISODate(addDays(now, offset));
  const readyIn = (from: string, to: string) =>
    materials.filter((m) => m.status === "ready" && m.dueDate >= from && m.dueDate <= to).length;
  const current = readyIn(toIso(-3), toIso(7));
  const previous = readyIn(toIso(-10), toIso(-4));
  const pct = previous === 0 ? (current > 0 ? 100 : null) : pctChange(current, previous);
  return { current, previous, pct };
}

/* ------------------------------------------------------------------ */
/* Aggregated dashboard metrics                                        */
/* ------------------------------------------------------------------ */

export interface DashboardMetrics {
  totalEarnings: number;
  earnings: { current: number; previous: number; pct: number | null };
  activeStudents: number;
  totalStudents: number;
  capacity: number;
  newStudents: { current: number; previous: number; pct: number | null };
  hoursCurrent: number;
  hoursTarget: number;
  hours: { current: number; previous: number; pct: number | null };
  hoursThisWeek: number;
  materialsReady: number;
  materialsTotal: number;
  materials: { current: number; previous: number; pct: number | null };
  trials: TrialSummary;
  avgProgress: number;
}

export function dashboardMetrics(state: AppState, now: Date = new Date()): DashboardMetrics {
  const earnings = rollingEarnings(state.payments, now);

  const newInRange = (from: Date, to: Date) =>
    state.students.filter((s) => {
      const t = new Date(s.createdAt).getTime();
      return t >= from.getTime() && t < to.getTime();
    }).length;
  const newCurrent = newInRange(addDays(now, -30), addDays(now, 1));
  const newPrevious = newInRange(addDays(now, -60), addDays(now, -30));

  const hoursCurrent = deliveredHours(state.sessions, {
    from: addDays(now, -30),
    to: addDays(now, 1),
  });
  const hoursPrevious = deliveredHours(state.sessions, {
    from: addDays(now, -60),
    to: addDays(now, -30),
  });

  const weekStart = startOfWeek(now);
  const hoursThisWeek = deliveredHours(state.sessions, {
    from: weekStart,
    to: addDays(weekStart, 7),
  });

  const mat = materialCounts(state.materials);
  const materials = materialsMomentum(state.materials, now);

  return {
    totalEarnings: totalEarnings(state.payments),
    earnings,
    activeStudents: activeStudents(state.students).length,
    totalStudents: state.students.length,
    capacity: state.settings.studentCapacity,
    newStudents: {
      current: newCurrent,
      previous: newPrevious,
      pct: pctChange(newCurrent, newPrevious),
    },
    hoursCurrent,
    hoursTarget: state.settings.monthlyHoursTarget,
    hours: { current: hoursCurrent, previous: hoursPrevious, pct: pctChange(Math.round(hoursCurrent), Math.round(hoursPrevious)) },
    hoursThisWeek,
    materialsReady: mat.ready,
    materialsTotal: state.materials.length,
    materials,
    trials: trialSummary(state.trials),
    avgProgress: averageProgress(state.students),
  };
}

/** Plain-language delta line for stat cards. */
export function deltaCopy(pct: number | null): { direction: "up" | "down" | "flat"; text: string } {
  if (pct === null) return { direction: "flat", text: "New this month — no prior data" };
  if (pct === 0) return { direction: "flat", text: "No change from last month" };
  if (pct > 0) return { direction: "up", text: `${pct}% increase from last month` };
  return { direction: "down", text: `${Math.abs(pct)}% decrease from last month` };
}
