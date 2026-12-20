import { addDays, isSameDay, parseLocalDate, startOfWeek, toISODate } from "./format";
import type { AppState, SessionStatus, TrialStatus } from "@/types";

/**
 * The calendar's data model.
 *
 * A month is drawn as a fixed 6 × 7 grid rather than "as many weeks as this
 * month happens to need". A five-row February and a six-row August would
 * otherwise make the whole page jump by a row's height every time you step to
 * the next month — and the row you were looking at would move under the pointer.
 *
 * Lessons and trials are flattened into one `CalendarEvent` list so a day cell
 * never has to know which collection a row came from. Trials without a time yet
 * sort to the top of their day, which is where an untimed booking belongs.
 */

export type CalendarEventKind = "session" | "trial";

export interface CalendarEvent {
  id: string;
  kind: CalendarEventKind;
  /** YYYY-MM-DD */
  date: string;
  /** minutes since local midnight; null when a trial has no time yet */
  minutes: number | null;
  durationMin: number;
  /** student name, or the trial's name */
  title: string;
  /** lesson topic, or the trial's level / source line */
  detail: string;
  status: SessionStatus | TrialStatus;
  /** stripe colour: the student's own tint, or brand for a trial */
  color: string;
  /** where the row's primary action goes */
  href: string;
}

export interface CalendarDay {
  /** YYYY-MM-DD */
  iso: string;
  date: Date;
  inMonth: boolean;
  isToday: boolean;
}

const TRIAL_COLOR = "#e65f2b";

function minutesOf(value: string | undefined): number | null {
  if (!value) return null;
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
}

/** One Monday-first week of day cells. */
export function weekDays(anchor: Date, today: Date = new Date()): CalendarDay[] {
  const start = startOfWeek(anchor);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    return {
      iso: toISODate(date),
      date,
      inMonth: date.getMonth() === anchor.getMonth(),
      isToday: isSameDay(date, today),
    };
  });
}

/** Six Monday-first weeks covering `anchor`'s month, padded with the neighbours. */
export function monthMatrix(anchor: Date, today: Date = new Date()): CalendarDay[][] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = startOfWeek(first);
  const rows = Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 7 }, (_, col) => {
      const date = addDays(start, row * 7 + col);
      return {
        iso: toISODate(date),
        date,
        inMonth: date.getMonth() === anchor.getMonth(),
        isToday: isSameDay(date, today),
      };
    }),
  );
  // A 28-day February opens on a Monday and ends on a Sunday: the sixth row is
  // then a whole week of the *next* month with nothing booked in it, which draws
  // as an empty band at the foot of the card. Keep five rows in that case; the
  // height still does not jump between months because 5 → 6 only happens when
  // the month actually needs the sixth.
  const last = rows[rows.length - 1];
  if (last && last.every((day) => !day.inMonth)) return rows.slice(0, 5);
  return rows;
}

/** Lessons and trials in one list, sorted the way a day reads. */
export function calendarEvents(state: AppState): CalendarEvent[] {
  const studentById = new Map(state.students.map((s) => [s.id, s]));
  const events: CalendarEvent[] = [];

  for (const session of state.sessions) {
    const student = studentById.get(session.studentId);
    const [date, time] = session.startsAt.split("T");
    events.push({
      id: session.id,
      kind: "session",
      date,
      minutes: minutesOf(time),
      durationMin: session.durationMin,
      title: student?.name ?? "Unknown student",
      detail: session.topic,
      status: session.status,
      color: student?.color ?? "#797979",
      href: student ? `/students/${student.id}` : "/students",
    });
  }

  for (const trial of state.trials) {
    events.push({
      id: trial.id,
      kind: "trial",
      date: trial.date,
      minutes: minutesOf(trial.time),
      durationMin: 0,
      title: trial.name,
      detail: trial.level ? `Trial · ${trial.level}` : "Trial lesson",
      status: trial.status,
      color: TRIAL_COLOR,
      href: "/trials",
    });
  }

  return events.sort(compareEvents);
}

/**
 * Timed rows read top to bottom; untimed trials sit above them, because an
 * all-day item belongs at the head of the day. Equal times keep trials first so
 * a trial never hides under the lesson that follows it.
 */
export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  const am = a.minutes ?? -1;
  const bm = b.minutes ?? -1;
  if (am !== bm) return am - bm;
  if (a.kind !== b.kind) return a.kind === "trial" ? -1 : 1;
  return a.title.localeCompare(b.title);
}

export function groupByDay(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const bucket = map.get(event.date);
    if (bucket) bucket.push(event);
    else map.set(event.date, [event]);
  }
  return map;
}

/** Busiest day of the month, in booked hours — used for the summary line. */
export function busiestDay(
  events: CalendarEvent[],
  month: number,
  year: number,
): { iso: string; hours: number } | null {
  const hours = new Map<string, number>();
  for (const event of events) {
    if (event.kind !== "session") continue;
    const at = parseLocalDate(event.date);
    if (at.getMonth() !== month || at.getFullYear() !== year) continue;
    hours.set(event.date, (hours.get(event.date) ?? 0) + event.durationMin / 60);
  }
  let best: { iso: string; hours: number } | null = null;
  for (const [iso, h] of hours) {
    if (!best || h > best.hours || (h === best.hours && iso < best.iso)) best = { iso, hours: h };
  }
  return best;
}
