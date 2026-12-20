import { describe, expect, it } from "vitest";
import {
  busiestDay,
  calendarEvents,
  compareEvents,
  groupByDay,
  monthMatrix,
  weekDays,
  type CalendarEvent,
} from "./calendar";
import { createEmptyState } from "./initialState";
import { startOfWeek, toISODate } from "./format";
import type { AppState, Session, Student, Trial } from "@/types";

/** A fixed "today" so the grid never depends on when the suite runs. */
const NOW = new Date(2025, 1, 12, 9, 0, 0); // Wed 12 Feb 2025

/** An empty, real studio plus whatever the test needs to book into it. */
function studio(
  sessions: Session[] = [],
  trials: Trial[] = [],
  students: Pick<Student, "id" | "name" | "color">[] = [],
): AppState {
  return {
    ...createEmptyState(NOW),
    sessions,
    trials,
    students: students as Student[],
  };
}

function lesson(id: string, studentId: string, startsAt: string, durationMin = 60): Session {
  return {
    id,
    studentId,
    startsAt,
    durationMin,
    topic: "Reported speech",
    skillFocus: "Grammar",
    status: "scheduled",
  };
}

function event(partial: Partial<CalendarEvent> & Pick<CalendarEvent, "id" | "date">): CalendarEvent {
  return {
    kind: "session",
    minutes: 600,
    durationMin: 60,
    title: "Nour Hassan",
    detail: "Present perfect",
    status: "scheduled",
    color: "#d398e7",
    href: "/students/stu_s1",
    ...partial,
  };
}

describe("weekDays", () => {
  it("starts on Monday and runs seven consecutive days", () => {
    const days = weekDays(NOW, NOW);
    expect(days).toHaveLength(7);
    expect(days[0].iso).toBe("2025-02-10");
    expect(days[6].iso).toBe("2025-02-16");
    expect(days[0].date.getDay()).toBe(1);
  });

  it("marks only the anchor day as today", () => {
    const days = weekDays(NOW, NOW);
    expect(days.filter((d) => d.isToday).map((d) => d.iso)).toEqual(["2025-02-12"]);
  });

  it("pads a week that spans a month boundary, flagging out-of-month days", () => {
    const days = weekDays(new Date(2025, 2, 1), NOW); // Sat 1 Mar 2025
    expect(days.map((d) => d.iso)).toEqual([
      "2025-02-24",
      "2025-02-25",
      "2025-02-26",
      "2025-02-27",
      "2025-02-28",
      "2025-03-01",
      "2025-03-02",
    ]);
    expect(days.filter((d) => d.inMonth).map((d) => d.iso)).toEqual([
      "2025-03-01",
      "2025-03-02",
    ]);
  });
});

describe("monthMatrix", () => {
  it("draws the weeks the month actually needs", () => {
    // 2025: Jan starts Wed (5 rows), Mar and Jun start Sat/Sun (6 rows).
    for (const [month, rows] of [
      [0, 5],
      [2, 6],
      [5, 6],
      [11, 5],
    ] as const) {
      const grid = monthMatrix(new Date(2025, month, 15), NOW);
      expect(grid).toHaveLength(rows);
      for (const row of grid) expect(row).toHaveLength(7);
    }
  });

  it("covers the whole month it anchors on", () => {
    const grid = monthMatrix(new Date(2025, 1, 15), NOW);
    const cells = grid.flat();
    const inMonth = cells.filter((c) => c.inMonth).map((c) => c.iso);
    // February 2025 starts on a Saturday and runs 28 days: five rows suffice.
    expect(grid).toHaveLength(5);
    expect(inMonth).toHaveLength(28);
    expect(inMonth[0]).toBe("2025-02-01");
    expect(inMonth[inMonth.length - 1]).toBe("2025-02-28");
  });

  it("drops only a whole trailing week that belongs to the next month", () => {
    // March 2025 opens on a Saturday: row six runs Mon 31 Mar … Sun 6 Apr, so
    // it is partly March and must be kept.
    const march = monthMatrix(new Date(2025, 2, 15), NOW);
    expect(march).toHaveLength(6);
    expect(march[5].some((d) => d.inMonth)).toBe(true);
    // February 2025 ends on Friday, so the sixth row is all of March and goes.
    const feb = monthMatrix(new Date(2025, 1, 15), NOW);
    expect(feb[4].some((d) => d.inMonth)).toBe(true);
  });

  it("starts every grid on a Monday and stays contiguous", () => {
    const cells = monthMatrix(new Date(2025, 7, 20), NOW).flat();
    expect(cells[0].date.getDay()).toBe(1);
    for (let i = 1; i < cells.length; i += 1) {
      const delta = cells[i].date.getTime() - cells[i - 1].date.getTime();
      expect(delta).toBe(86_400_000);
    }
  });
});

describe("calendarEvents", () => {
  it("merges lessons and trials into one dated list", () => {
    const state = studio(
      [lesson("ses_a", "stu_a", "2025-02-12T18:00")],
      [{ id: "trl_a", name: "Maya Saleh", date: "2025-02-12", time: "11:00", status: "scheduled" }],
      [{ id: "stu_a", name: "Nour Hassan", color: "#d398e7" }],
    );
    const events = calendarEvents(state);

    expect(events).toHaveLength(2);
    const ids = new Set(events.map((e) => e.id));
    expect(ids).toEqual(new Set(["ses_a", "trl_a"]));
  });

  it("carries the student's own tint and links back to the profile", () => {
    const state = studio(
      [lesson("ses_a", "stu_a", "2025-02-12T18:00")],
      [],
      [{ id: "stu_a", name: "Nour Hassan", color: "#d398e7" }],
    );
    const [only] = calendarEvents(state);
    expect(only.color).toBe("#d398e7");
    expect(only.href).toBe("/students/stu_a");
    expect(only.title).toBe("Nour Hassan");
  });

  it("returns nothing for a studio with no bookings", () => {
    expect(calendarEvents(studio())).toEqual([]);
  });

  it("puts an untimed trial ahead of every timed lesson that day", () => {
    const a = event({ id: "a", date: "2025-02-12", minutes: 540 });
    const b = event({
      id: "b",
      date: "2025-02-12",
      kind: "trial",
      minutes: null,
      title: "Maya Saleh",
      href: "/trials",
    });
    expect([a, b].sort(compareEvents)[0].id).toBe("b");
  });

  it("breaks a same-minute tie with the trial first", () => {
    const a = event({ id: "a", date: "2025-02-12", minutes: 600 });
    const b = event({ id: "b", date: "2025-02-12", minutes: 600, kind: "trial", href: "/trials" });
    expect([a, b].sort(compareEvents)[0].id).toBe("b");
  });

  it("sorts a whole day by start time", () => {
    const state = studio(
      [
        lesson("ses_late", "stu_a", "2025-02-12T19:30"),
        lesson("ses_early", "stu_a", "2025-02-12T09:00"),
        lesson("ses_mid", "stu_a", "2025-02-12T14:00"),
      ],
      [],
      [{ id: "stu_a", name: "Nour Hassan", color: "#d398e7" }],
    );
    const grouped = groupByDay(calendarEvents(state));
    expect([...grouped.get("2025-02-12")!.map((r) => r.id)]).toEqual([
      "ses_early",
      "ses_mid",
      "ses_late",
    ]);
  });
});

describe("groupByDay", () => {
  it("keeps insertion order inside a day and separates days", () => {
    const rows = groupByDay([
      event({ id: "1", date: "2025-02-12", minutes: 540 }),
      event({ id: "2", date: "2025-02-12", minutes: 600 }),
      event({ id: "3", date: "2025-02-13", minutes: 600 }),
    ]);
    expect([...rows.keys()]).toEqual(["2025-02-12", "2025-02-13"]);
    expect(rows.get("2025-02-12")?.map((r) => r.id)).toEqual(["1", "2"]);
  });
});

describe("busiestDay", () => {
  it("returns the day with the most booked lesson time", () => {
    const state = studio(
      [
        lesson("a", "stu_a", "2025-02-12T09:00", 60),
        lesson("b", "stu_a", "2025-02-12T11:00", 90),
        lesson("c", "stu_a", "2025-02-13T09:00", 60),
      ],
      [],
      [{ id: "stu_a", name: "Nour Hassan", color: "#d398e7" }],
    );
    const best = busiestDay(calendarEvents(state), 1, 2025);
    expect(best?.iso).toBe("2025-02-12");
    expect(best?.hours).toBeCloseTo(2.5, 5);
  });

  it("adds up several lessons on the same day", () => {
    const best = busiestDay(
      [
        event({ id: "a", date: "2025-02-14", durationMin: 60 }),
        event({ id: "b", date: "2025-02-14", durationMin: 45 }),
      ],
      1,
      2025,
    );
    expect(best?.iso).toBe("2025-02-14");
    expect(best?.hours).toBeCloseTo(1.75, 5);
  });

  it("ignores trials, which carry no duration", () => {
    const best = busiestDay(
      [event({ id: "t", date: "2025-02-12", kind: "trial", durationMin: 0, href: "/trials" })],
      1,
      2025,
    );
    expect(best).toBeNull();
  });

  it("breaks an hours tie on the earlier date", () => {
    const best = busiestDay(
      [
        event({ id: "a", date: "2025-02-20" }),
        event({ id: "b", date: "2025-02-14" }),
      ],
      1,
      2025,
    );
    expect(best?.iso).toBe("2025-02-14");
  });

  it("only counts the month it is asked about", () => {
    const best = busiestDay([event({ id: "a", date: "2025-03-03" })], 1, 2025);
    expect(best).toBeNull();
  });
});

describe("week anchor", () => {
  it("uses the same Monday as the dashboard's week", () => {
    expect(toISODate(startOfWeek(NOW))).toBe("2025-02-10");
    expect(weekDays(NOW, NOW)[0].iso).toBe(toISODate(startOfWeek(NOW)));
  });
});
