import { describe, expect, it } from "vitest";
import type {
  AppState,
  Material,
  Payment,
  Session,
  Settings,
  Student,
  Trial,
} from "@/types";
import {
  activeStudents,
  dashboardMetrics,
  deltaCopy,
  monthlySeries,
  paymentsInRange,
  statusCounts,
  studentBalanceHours,
  totalEarnings,
  trialSummary,
  weeklyLoad,
} from "./selectors";

const NOW = new Date("2026-06-15T10:00:00");

const settings: Settings = {
  tutorName: "Mahmoud Adel",
  tutorRole: "English tutor",
  studioName: "Lingua Tutoring",
  email: "t@example.com",
  currency: "USD",
  defaultHourlyRate: 30,
  weeklyTargetHours: 22,
  monthlyHoursTarget: 96,
  monthlyRevenueTarget: 3000,
  studentCapacity: 10,
  apiKey: "lng_live_test",
  keyCreatedAt: NOW.toISOString(),
};

function student(over: Partial<Student> & Pick<Student, "id" | "name">): Student {
  return {
    email: `${over.id}@example.com`,
    programme: "General English",
    startLevel: "A2",
    currentLevel: "B1",
    targetLevel: "B2",
    status: "on_track",
    hourlyRate: 30,
    weeklyHours: 3,
    startDate: "2026-01-10",
    goals: "Speak confidently.",
    weakPoints: [],
    strongPoints: [],
    color: "#d398e7",
    progress: 50,
    createdAt: "2026-01-10T09:30",
    ...over,
  };
}

const students: Student[] = [
  student({ id: "stu_a", name: "Nour Hassan", status: "on_track" }),
  student({ id: "stu_b", name: "Omar Khaled", status: "behind", progress: 20 }),
  student({ id: "stu_c", name: "Youssef Adel", status: "completed", progress: 100 }),
];

const payments: Payment[] = [
  // current 30-day window (now -30 .. now +1)
  { id: "p1", studentId: "stu_a", date: "2026-06-01", amount: 400, method: "Cash", hoursPurchased: 12 },
  { id: "p2", studentId: "stu_a", date: "2026-06-10", amount: 250.5, method: "Card", hoursPurchased: 8 },
  // previous 30-day window (now -60 .. now -30)
  { id: "p3", studentId: "stu_b", date: "2026-05-05", amount: 200, method: "Wise", hoursPurchased: 6 },
  // outside both windows
  { id: "p4", studentId: "stu_c", date: "2026-01-20", amount: 100, method: "Cash", hoursPurchased: 4 },
];

// NOW (2026-06-15) is a Monday, so Mon 15th → Sun 21st is the current week.
const sessions: Session[] = [
  {
    id: "ses_1",
    studentId: "stu_a",
    startsAt: "2026-06-15T16:00",
    durationMin: 60,
    topic: "Present perfect",
    skillFocus: "Grammar",
    status: "completed",
  },
  {
    id: "ses_2",
    studentId: "stu_a",
    startsAt: "2026-06-16T16:00",
    durationMin: 90,
    topic: "Fluency drill",
    skillFocus: "Speaking",
    status: "completed",
  },
  {
    id: "ses_3",
    studentId: "stu_a",
    startsAt: "2026-06-15T18:00",
    durationMin: 60,
    topic: "Cancelled one",
    skillFocus: "Listening",
    status: "cancelled",
  },
  {
    id: "ses_4",
    studentId: "stu_b",
    startsAt: "2026-06-04T18:00",
    durationMin: 60,
    topic: "Negotiation",
    skillFocus: "Speaking",
    status: "completed",
  },
  {
    id: "ses_5",
    studentId: "stu_b",
    startsAt: "2026-06-17T18:00",
    durationMin: 60,
    topic: "Future session",
    skillFocus: "Speaking",
    status: "scheduled",
  },
];

const trials: Trial[] = [
  { id: "t1", name: "A", date: "2026-06-17", status: "scheduled" },
  { id: "t2", name: "B", date: "2026-06-12", status: "completed" },
  { id: "t3", name: "C", date: "2026-05-20", status: "converted" },
  { id: "t4", name: "D", date: "2026-05-28", status: "lost" },
  { id: "t5", name: "E", date: "2026-06-14", status: "completed" },
];

const materials: Material[] = [
  { id: "m1", studentId: "stu_a", title: "Worksheet", type: "Worksheet", status: "ready", dueDate: "2026-06-16" },
  { id: "m2", studentId: "stu_a", title: "Slides", type: "Slides", status: "in_progress", dueDate: "2026-06-18" },
  { id: "m3", studentId: "stu_b", title: "Audio", type: "Audio", status: "todo", dueDate: "2026-06-20" },
];

function makeState(over: Partial<AppState> = {}): AppState {
  return {
    version: 1,
    students,
    sessions,
    payments,
    trials,
    materials,
    plans: [],
    examResults: [],
    settings,
    ...over,
  };
}

describe("statusCounts / activeStudents", () => {
  it("counts every status bucket", () => {
    expect(statusCounts(students)).toEqual({
      on_track: 1,
      behind: 1,
      at_risk: 0,
      completed: 1,
    });
  });

  it("returns a zeroed record for an empty roster", () => {
    expect(statusCounts([])).toEqual({ on_track: 0, behind: 0, at_risk: 0, completed: 0 });
  });

  it("drops completed students from the active list", () => {
    const ids = activeStudents(students).map((s) => s.id);
    expect(ids).toEqual(["stu_a", "stu_b"]);
  });
});

describe("payments", () => {
  it("sums payments with two-decimal rounding", () => {
    expect(totalEarnings(payments)).toBe(950.5);
    expect(totalEarnings([])).toBe(0);
  });

  it("filters on an inclusive-from, exclusive-to range", () => {
    // [from, to): a payment dated exactly `to` is excluded.
    const from = new Date("2026-06-01T00:00:00");
    const to = new Date("2026-06-10T00:00:00");
    const inRange = paymentsInRange(payments, from, to);
    expect(inRange.map((p) => p.id)).toEqual(["p1"]); // p2 sits exactly on `to`
  });

  it("includes a payment dated exactly `from`", () => {
    const inRange = paymentsInRange(payments, new Date("2026-06-10T00:00:00"), new Date("2026-06-11T00:00:00"));
    expect(inRange.map((p) => p.id)).toEqual(["p2"]);
  });
});

describe("monthlySeries", () => {
  it("returns exactly six points ending with the month of now", () => {
    const series = monthlySeries(makeState(), 6, NOW);
    expect(series).toHaveLength(6);
    expect(series[5].key).toBe("2026-06");
    expect(series[5].label).toBe("Jun");
    expect(series[5].full).toBe("June 2026");
    expect(series[0].key).toBe("2026-01");
  });

  it("aggregates payments and completed-session hours per month", () => {
    const series = monthlySeries(makeState(), 6, NOW);
    const june = series[5];
    expect(june.total).toBe(651); // 400 + 250.5, rounded
    expect(june.payments).toBe(2);
    expect(june.sessions).toBe(3); // three completed sessions in June
    expect(june.hours).toBe(3.5); // 60 + 90 + 60 minutes
    const january = series[0];
    expect(january.total).toBe(100);
    expect(january.sessions).toBe(0);
  });

  it("is monotonic in month keys", () => {
    const keys = monthlySeries(makeState(), 6, NOW).map((p) => p.key);
    expect([...keys].sort()).toEqual(keys);
  });
});

describe("studentBalanceHours", () => {
  it("subtracts delivered hours from purchased hours", () => {
    // stu_a bought 12 + 8 = 20 h and had 1 + 1.5 h delivered.
    expect(studentBalanceHours(makeState(), "stu_a")).toBe(17.5);
  });

  it("counts only completed sessions as delivered", () => {
    expect(studentBalanceHours(makeState(), "stu_b")).toBe(5); // 6 bought - 1 delivered
  });

  it("returns 0 when a student has neither payments nor sessions", () => {
    const state = makeState({ students: [student({ id: "stu_z", name: "New" })], payments: [], sessions: [] });
    expect(studentBalanceHours(state, "stu_z")).toBe(0);
  });
});

describe("trialSummary", () => {
  it("counts scheduled, delivered, converted and lost", () => {
    expect(trialSummary(trials)).toEqual({
      total: 5,
      scheduled: 1,
      delivered: 4, // 2 completed + 1 converted + 1 lost
      converted: 1,
      lost: 1,
      followUp: 2,
      conversionRate: 25, // 1 / 4
    });
  });

  it("guards against division by zero", () => {
    expect(trialSummary([])).toMatchObject({ total: 0, conversionRate: 0 });
  });
});

describe("dashboardMetrics", () => {
  const metrics = dashboardMetrics(makeState(), NOW);

  it("returns finite aggregates", () => {
    const fields = {
      totalEarnings: metrics.totalEarnings,
      "earnings.current": metrics.earnings.current,
      "earnings.previous": metrics.earnings.previous,
      activeStudents: metrics.activeStudents,
      totalStudents: metrics.totalStudents,
      hoursCurrent: metrics.hoursCurrent,
      hoursPrevious: metrics.hours.previous,
      hoursThisWeek: metrics.hoursThisWeek,
      materialsReady: metrics.materialsReady,
      materialsTotal: metrics.materialsTotal,
      avgProgress: metrics.avgProgress,
    };
    for (const [name, value] of Object.entries(fields)) {
      expect(Number.isFinite(value), name).toBe(true);
    }
    // `earnings.pct` is legitimately null when the prior window is empty.
    expect(metrics.earnings.pct === null || Number.isFinite(metrics.earnings.pct)).toBe(true);
    expect(metrics.materials.pct === null || Number.isFinite(metrics.materials.pct)).toBe(true);
    expect(metrics.newStudents.pct === null || Number.isFinite(metrics.newStudents.pct)).toBe(true);
    expect(metrics.hours.pct === null || Number.isFinite(metrics.hours.pct)).toBe(true);
  });

  it("returns finite numbers for the core stat cards", () => {
    for (const key of ["totalEarnings", "hoursCurrent", "hoursThisWeek", "avgProgress"] as const) {
      expect(Number.isFinite(metrics[key]), key).toBe(true);
    }
    expect(Number.isFinite(metrics.activeStudents)).toBe(true);
    expect(Number.isFinite(metrics.materialsReady)).toBe(true);
  });

  it("reports totals, capacity and status rollups", () => {
    expect(metrics.totalEarnings).toBe(950.5);
    expect(metrics.activeStudents).toBe(2);
    expect(metrics.totalStudents).toBe(3);
    expect(metrics.capacity).toBe(10);
    expect(metrics.trials.total).toBe(5);
    expect(metrics.avgProgress).toBe(57); // (50 + 20 + 100) / 3
    expect(metrics.materialsReady).toBe(1);
    expect(metrics.materialsTotal).toBe(3);
  });

  it("computes rolling earnings for the 30-day window", () => {
    expect(metrics.earnings.current).toBe(650.5);
    expect(metrics.earnings.previous).toBe(200);
    // pctChange rounds both sides first: (651 - 200) / 200 = 225.5 → 226.
    expect(metrics.earnings.pct).toBe(226);
  });
});

describe("deltaCopy", () => {
  it("describes an increase", () => {
    expect(deltaCopy(12)).toEqual({ direction: "up", text: "12% increase from last month" });
  });

  it("describes a decrease with an absolute magnitude", () => {
    expect(deltaCopy(-8)).toEqual({ direction: "down", text: "8% decrease from last month" });
  });

  it("treats zero as flat", () => {
    expect(deltaCopy(0)).toEqual({ direction: "flat", text: "No change from last month" });
  });

  it("treats null as flat with a no-prior-data line", () => {
    const copy = deltaCopy(null);
    expect(copy.direction).toBe("flat");
    expect(copy.text).toContain("no prior data");
  });
});

describe("weeklyLoad", () => {
  it("returns Monday-first entries for 7 days", () => {
    const load = weeklyLoad(makeState(), NOW);
    expect(load).toHaveLength(7);
    expect(load.map((d) => d.label)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(load.map((d) => d.index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(load[0].iso).toBe("2026-06-15"); // NOW is a Monday
    expect(load[6].iso).toBe("2026-06-21");
  });

  it("flags today and totals session hours per weekday", () => {
    const load = weeklyLoad(makeState(), NOW);
    expect(load.filter((d) => d.isToday).map((d) => d.label)).toEqual(["Mon"]);
    // Monday holds ses_1 (60m completed) — ses_3 is cancelled and excluded.
    expect(load[0].sessions.map((s) => s.id)).toEqual(["ses_1"]);
    expect(load[0].hours).toBe(1);
    // Tuesday: ses_2 (90m completed)
    expect(load[1].sessions.map((s) => s.id)).toEqual(["ses_2"]);
    expect(load[1].hours).toBe(1.5);
    // Wednesday: scheduled future session counts toward load
    expect(load[2].sessions.map((s) => s.id)).toEqual(["ses_5"]);
    expect(load[3].hours).toBe(0);
  });

  it("excludes cancelled sessions from the weekday hours", () => {
    const cancelledOnly = makeState({
      sessions: [sessions.find((s) => s.status === "cancelled")!],
    });
    const monday = weeklyLoad(cancelledOnly, NOW)[0];
    expect(monday.sessions).toHaveLength(0);
    expect(monday.hours).toBe(0);
    expect(weeklyLoad(makeState(), NOW)[0].hours).toBe(1);
  });
});
