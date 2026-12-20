import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  BookOpenCheck,
  Check,
  GraduationCap,
  Plus,
  Users,
} from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import IntroRise from "@/components/reactbits/IntroRise";
import OrbitStat from "@/components/reactbits/OrbitStat";
import TypeText, { useIntroPlayed, useIntroSettled } from "@/components/reactbits/TypeText";
import { INTRO_END, INTRO_TEMPO } from "@/components/reactbits/introClock";
import {
  buttonClass,
  Card,
  Dropdown,
  EmptyState,
  ProgressRing,
  StatusPill,
  Tabs,
} from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import {
  STUDENT_STATUS_META,
  PILL_TONE_HEX,
} from "@/lib/labels";
import {
  addDays,
  clamp,
  fmtTime,
  fmtDaySmart,
  moneyParts,
  pad2,
  firstName,
  startOfWeek,
  toISODate,
} from "@/lib/format";
import {
  dashboardMetrics,
  deliveredHours,
  paymentsInRange,
  pendingMaterialsFor,
  statusCounts,
  todaySessions,
  totalEarnings,
  weeklyLoad,
  type WeekdayLoad,
} from "@/lib/selectors";
import { pctChange } from "@/lib/format";
import type { CEFRLevel, Session, Student } from "@/types";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function Dashboard() {
  const { state, toggleSessionDone } = useStore();
  const toast = useToast();
  const intro = useIntroPlayed();
  // Numbers, arcs and rings hold still until the type-on wave is done, so the
  // two never compete for frames.
  // The four stat cards are the wave: the counters start when they finish,
  // not when the last footnote on the page finishes.
  const settled = useIntroSettled(intro, "cards");
  const now = useMemo(() => new Date(), []);
  const [period, setPeriod] = useState("30");
  const [level, setLevel] = useState<"all" | CEFRLevel>("all");
  const [status, setStatus] = useState<"all" | Student["status"]>("all");
  const [sort, setSort] = useState<"next" | "name" | "progress">("next");
  const [gaugeScope, setGaugeScope] = useState("all");
  const [weekOffset, setWeekOffset] = useState("0");
  const [todayTab, setTodayTab] = useState("all");

  const metrics = useMemo(() => dashboardMetrics(state, now), [state, now]);
  const days = Number(period);

  const earnings = useMemo(() => {
    const current = totalEarnings(
      paymentsInRange(state.payments, addDays(now, -days), addDays(now, 1)),
    );
    const previous = totalEarnings(
      paymentsInRange(state.payments, addDays(now, -days * 2), addDays(now, -days)),
    );
    return { current, previous, pct: pctChange(Math.round(current), Math.round(previous)) };
  }, [state.payments, now, days]);

  const hours = useMemo(() => {
    const current = deliveredHours(state.sessions, {
      from: addDays(now, -days),
      to: addDays(now, 1),
    });
    const previous = deliveredHours(state.sessions, {
      from: addDays(now, -days * 2),
      to: addDays(now, -days),
    });
    return { current, previous, pct: pctChange(Math.round(current), Math.round(previous)) };
  }, [state.sessions, now, days]);

  const nextSessionByStudent = useMemo(() => {
    const map = new Map<string, Session>();
    for (const session of state.sessions) {
      if (session.status !== "scheduled") continue;
      if (new Date(session.startsAt.replace("T", " ")).getTime() < now.getTime()) continue;
      const prev = map.get(session.studentId);
      if (!prev || session.startsAt < prev.startsAt) map.set(session.studentId, session);
    }
    return map;
  }, [state.sessions, now]);

  const tableStudents = useMemo(() => {
    const filtered = state.students.filter((s) => {
      if (level !== "all" && s.currentLevel !== level) return false;
      if (status !== "all" && s.status !== status) return false;
      return true;
    });
    const scored = [...filtered];
    scored.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "progress") return b.progress - a.progress;
      const sa = nextSessionByStudent.get(a.id)?.startsAt ?? "9999";
      const sb = nextSessionByStudent.get(b.id)?.startsAt ?? "9999";
      return sa.localeCompare(sb);
    });
    return scored.slice(0, 5);
  }, [state.students, level, status, sort, nextSessionByStudent]);

  const gaugeStudents = useMemo(
    () =>
      gaugeScope === "all"
        ? state.students
        : state.students.filter((s) => s.programme === gaugeScope),
    [state.students, gaugeScope],
  );
  const counts = useMemo(() => statusCounts(gaugeStudents), [gaugeStudents]);
  const delayed = counts.behind + counts.at_risk;
  const avgProgress =
    gaugeStudents.length === 0
      ? 0
      : Math.round(gaugeStudents.reduce((sum, s) => sum + s.progress, 0) / gaugeStudents.length);

  const sessionsToday = useMemo(() => todaySessions(state, now), [state, now]);
  const trialsToday = useMemo(
    () => state.trials.filter((t) => t.date === toISODate(now)),
    [state.trials, now],
  );
  const upcomingToday = sessionsToday.filter((s) => s.status === "scheduled");
  const completedToday = sessionsToday.filter((s) => s.status === "completed");
  const todayRowsCount =
    todayTab === "trials"
      ? trialsToday.length
      : todayTab === "upcoming"
        ? upcomingToday.length
        : todayTab === "completed"
          ? completedToday.length
          : sessionsToday.length;

  const load = useMemo(
    () => weeklyLoad(state, addDays(startOfWeek(now), Number(weekOffset) * 7)),
    [state, now, weekOffset],
  );

  const levelOptions = [
    { value: "all", label: "Level" },
    ...(["A1", "A2", "B1", "B2", "C1", "C2"] as CEFRLevel[]).map((l) => ({
      value: l,
      label: l,
    })),
  ];
  const statusOptions = [
    { value: "all", label: "Status" },
    ...(["on_track", "behind", "at_risk", "completed"] as Student["status"][]).map((s) => ({
      value: s,
      label: STUDENT_STATUS_META[s].label,
    })),
  ];
  const sortOptions = [
    { value: "next", label: "Sort: Next session" },
    { value: "name", label: "Sort: Name" },
    { value: "progress", label: "Sort: Progress" },
  ];
  const programmeOptions = [
    { value: "all", label: "All students" },
    ...[...new Set(state.students.map((s) => s.programme))].map((p) => ({
      value: p,
      label: p,
    })),
  ];
  const weekOptions = [
    { value: "0", label: "This week" },
    { value: "-1", label: "Last week" },
    { value: "1", label: "Next week" },
  ];

  const periodLabel = days === 30 ? "Last 30 days" : days === 90 ? "Last 90 days" : "Last 12 months";
  const materialReady = state.materials.filter((m) => m.status === "ready").length;
  // A brand-new studio has no students at all, which is not the same thing as a
  // filter that matched nothing: one needs an invitation, the other a looser filter.
  const noStudents = state.students.length === 0;

  /**
   * The whole page's entrance schedule in one place, in base seconds.
   *
   * Previously each block carried a literal offset (`1.04`, `1.06`, `+0.34`),
   * which drifted whenever the copied timeline changed and left the page's tail
   * finishing long after the numbers had already started counting. Deriving them
   * from the card's own span keeps the order fixed: every row starts after the
   * row above it has finished its *text*, not after a guessed delay.
   */
  const plan = useMemo(() => {
    // Row 3 owns the last thing to be read, so it defines the page's tail.
    const trialRow = (row: number) => INTRO_END + 0.2 + row * 0.03;
    const sessionRow = (row: number) => INTRO_END + 0.2 + row * 0.03;
    return {
      row2: INTRO_END,
      tableRow: (row: number) => INTRO_END + 0.06 + row * 0.03,
      trialRow,
      sessionRow,
      gaugeLegend: INTRO_END + 0.1,
      workloadCaption: INTRO_END + 0.32,
      /** the big figure in the today panel lands just after its last row */
      workloadDay: sessionRow(4) + 0.08,
    };
  }, []);

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      {/* overview header */}
      <IntroRise distance={14} duration={0.32} delay={0} play={intro}>
        <div className="flex h-[34px] items-center justify-between gap-3">
          <TypeText
            as="h2"
            className="card-title"
            text="Overview"
            start={0.04}
            caret
            play={intro}
          />
          <Dropdown
            value={period}
            options={[
              { value: "30", label: "Last 30 days" },
              { value: "90", label: "Last 90 days" },
              { value: "365", label: "Last 12 months" },
            ]}
            onChange={setPeriod}
            ariaLabel="Reporting period"
          />
        </div>
      </IntroRise>

      {/* stats — each card drawn as the thing it measures */}
      <section aria-label="Key numbers" className="grid justify-items-center gap-x-4 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
        <OrbitStat
          kind="coin"
          accent="#e6a350"
          label="Total earnings"
          value={<MoneyValue amount={earnings.current} play={settled} />}
          trendDir={trendDir(earnings.pct)}
          trendText={trendLabel(earnings.pct, "from the previous period")}
          start={0.14}
          play={intro}
          title={`${periodLabel} · all logged payments`}
        />
        <OrbitStat
          kind="seats"
          accent="#e89271"
          label="Active students"
          value={metrics.activeStudents}
          cap={`/${metrics.capacity}`}
          on={metrics.activeStudents}
          count={metrics.capacity}
          trendDir={trendDir(metrics.newStudents.pct)}
          trendText={
            metrics.newStudents.current > 0
              ? `${metrics.newStudents.current} enrolled in the last 30 days`
              : "No new enrolments this month"
          }
          start={0.34}
          play={intro}
          title={`${metrics.activeStudents} of ${metrics.capacity} seats taken`}
        />
        <OrbitStat
          kind="clock"
          accent="#70a1e5"
          label="Hours taught"
          value={hours.current}
          cap={`/${metrics.hoursTarget} Hrs`}
          on={hours.current}
          count={metrics.hoursTarget}
          trendDir={trendDir(hours.pct)}
          trendText={trendLabel(hours.pct, "from the previous period")}
          start={0.5}
          play={intro}
          title={`${hours.current} of ${metrics.hoursTarget} hours, one tick per hour`}
        />
        <OrbitStat
          kind="books"
          accent="#f0c274"
          label="Materials ready"
          value={materialReady}
          cap={`/${state.materials.length}`}
          on={materialReady}
          count={state.materials.length}
          trendDir={trendDir(metrics.materials.pct)}
          trendText={`${metrics.materials.current} ready for the next 7 days`}
          start={0.66}
          play={intro}
          title={`${materialReady} of ${state.materials.length} materials ready`}
        />
      </section>

      {/* row 2 */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,690fr)_minmax(0,400fr)] lg:gap-[30px]">
        <IntroRise distance={12} duration={0.4} delay={INTRO_END} play={intro}>
          <Card className="flex h-full flex-col p-[18px] pb-[10px] lg:h-[349px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TypeText
                as="h3"
                className="section-title"
                text="Student summary"
                start={INTRO_END + 0.02}
                play={intro}
              />
              <div className="flex flex-wrap items-center gap-2">
                {!noStudents && (
                  <>
                    <Dropdown value={level} options={levelOptions} onChange={(v) => setLevel(v as typeof level)} ariaLabel="Filter by level" menuWidth={150} />
                    <Dropdown value={status} options={statusOptions} onChange={(v) => setStatus(v as typeof status)} ariaLabel="Filter by status" menuWidth={180} />
                    <Dropdown value={sort} options={sortOptions} onChange={(v) => setSort(v as typeof sort)} ariaLabel="Sort students" menuWidth={190} />
                  </>
                )}
              </div>
            </div>

            {/* desktop table */}
            <div className="mt-4 hidden min-h-0 flex-1 lg:flex lg:flex-col">
              {noStudents ? (
                <StudentsEmpty />
              ) : (
                <>
                <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_64px] items-center gap-x-2 pb-2 text-[12px] font-semibold tracking-[0.01em] text-ink/70">
                  <span>
                    <TypeText text="Name" start={INTRO_END + 0.02} play={intro} />
                  </span>
                  <span>
                    <TypeText text="Programme" start={INTRO_END + 0.02} play={intro} />
                  </span>
                  <span>
                    <TypeText text="Next session" start={INTRO_END + 0.02} play={intro} />
                  </span>
                  <span>
                    <TypeText text="Status" start={INTRO_END + 0.02} play={intro} />
                  </span>
                  <span className="text-right">
                    <TypeText text="Progress" start={INTRO_END + 0.02} play={intro} />
                  </span>
                </div>
                <div className="border-t border-ink/10" />
                <div className="flex flex-col">
                  {tableStudents.length === 0 ? (
                    <div className="px-1 py-6 text-sm text-muted">
                      No students match these filters.
                    </div>
                  ) : (
                    tableStudents.map((student, rowIndex) => {
                      const session = nextSessionByStudent.get(student.id);
                      const rowStart = plan.tableRow(rowIndex);
                      return (
                        <Link
                          key={student.id}
                          to={`/students/${student.id}`}
                          className="group grid h-11 grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_64px] items-center gap-x-2 rounded-[10px] px-0 text-[13.5px] transition-colors hover:bg-white/45 focus-visible:bg-white/45"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="grid size-[26px] shrink-0 place-items-center rounded-full text-[10px] font-bold text-[#221820]"
                              style={{ backgroundColor: student.color }}
                              aria-hidden="true"
                            >
                              {student.name
                                .split(/\s+/)
                                .map((p) => p[0])
                                .slice(0, 2)
                                .join("")}
                            </span>
                            <TypeText
                              className="truncate font-medium text-ink"
                              text={student.name}
                              start={rowStart}
                              play={intro}
                            />
                          </span>
                          <TypeText
                            className="truncate text-[13px] text-ink/75"
                            text={student.programme}
                            start={rowStart + 0.02}
                            play={intro}
                          />
                          <TypeText
                            className="truncate text-[13px] text-ink/75 tabular"
                            text={
                              session
                                ? `${fmtDaySmart(session.startsAt, now)} · ${fmtTime(session.startsAt)}`
                                : student.status === "completed"
                                  ? "Plan finished"
                                  : "Not booked"
                            }
                            start={rowStart + 0.04}
                            play={intro}
                          />
                          <span>
                            <StatusPill tone={STUDENT_STATUS_META[student.status].tone}>
                              <TypeText
                                text={STUDENT_STATUS_META[student.status].label}
                                start={rowStart + 0.06}
                                play={intro}
                              />
                            </StatusPill>
                          </span>
                          <span className="flex justify-end">
                            <ProgressRing
                              value={student.progress}
                              color={PILL_TONE_HEX[STUDENT_STATUS_META[student.status].tone]}
                              size={32}
                              stroke={3.2}
                              play={settled}
                            />
                          </span>
                        </Link>
                      );
                    })
                  )}
                </div>
                <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-muted">
                  <span>
                    <TypeText
                      text={`Showing ${tableStudents.length} of ${state.students.length} students`}
                      start={INTRO_END + 0.34}
                      play={intro}
                    />
                  </span>
                  <Link to="/students" className="font-semibold text-ink/60 transition hover:text-brand">
                    <TypeText text="All students →" start={INTRO_END + 0.34} play={intro} />
                  </Link>
                </div>
                </>
              )}
            </div>

            {/* mobile list */}
            <div className="mt-3 flex flex-col lg:hidden">
              {noStudents ? (
                <StudentsEmpty className="mt-1" />
              ) : tableStudents.length === 0 ? (
                <p className="py-6 text-sm text-muted">No students match these filters.</p>
              ) : (
                tableStudents.map((student, rowIndex) => {
                  const session = nextSessionByStudent.get(student.id);
                  const rowStart = plan.tableRow(rowIndex);
                  return (
                    <Link
                      key={student.id}
                      to={`/students/${student.id}`}
                      className="flex items-center gap-2 border-t border-ink/8 py-2.5 first:border-t-0"
                    >
                      <span
                        className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold"
                        style={{ backgroundColor: student.color }}
                        aria-hidden="true"
                      >
                        {student.name
                          .split(/\s+/)
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          <TypeText text={student.name} start={rowStart} play={intro} />
                        </span>
                        <span className="block truncate text-[11px] text-muted">
                          <TypeText
                            text={`${student.programme} · ${
                              session
                                ? `${fmtDaySmart(session.startsAt, now)} ${fmtTime(session.startsAt)}`
                                : "Not booked"
                            }`}
                            start={rowStart + 0.02}
                            play={intro}
                          />
                        </span>
                      </span>
                      <StatusPill tone={STUDENT_STATUS_META[student.status].tone}>
                        <TypeText
                          text={STUDENT_STATUS_META[student.status].label}
                          start={rowStart + 0.04}
                          play={intro}
                        />
                      </StatusPill>
                      <ProgressRing
                        value={student.progress}
                        color={PILL_TONE_HEX[STUDENT_STATUS_META[student.status].tone]}
                        size={28}
                        stroke={3}
                        play={settled}
                      />
                    </Link>
                  );
                })
              )}
            </div>
          </Card>
        </IntroRise>

        <IntroRise distance={12} duration={0.4} delay={INTRO_END + 0.06} play={intro}>
          <Card className="flex h-full flex-col justify-between p-[18px] lg:h-[349px]">
            <div className="flex items-center justify-between gap-2">
              <TypeText
                as="h3"
                className="section-title"
                text="Overall progress"
                start={INTRO_END + 0.08}
                play={intro}
              />
              <Dropdown
                value={gaugeScope}
                options={programmeOptions}
                onChange={setGaugeScope}
                ariaLabel="Filter gauge by programme"
                menuWidth={200}
              />
            </div>
            <Gauge
              legendStart={plan.gaugeLegend}
              settled={settled}
              avgProgress={avgProgress}
              completed={counts.completed}
              delayed={delayed}
              onTrack={counts.on_track}
              total={gaugeStudents.length}
              play={intro}
            />
          </Card>
        </IntroRise>
      </div>

      {/* row 3 */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,690fr)_minmax(0,400fr)] lg:gap-[30px]">
        <IntroRise distance={12} duration={0.4} delay={INTRO_END + 0.18} play={intro}>
          <Card className="flex h-full flex-col p-[18px] lg:h-[291px]">
            <div className="flex items-center justify-between gap-2">
              <TypeText
                as="h3"
                className="section-title"
                text="Today's sessions"
                start={INTRO_END + 0.2}
                play={intro}
              />
              <Link
                to="/calendar"
                className="text-[11px] font-semibold text-ink/55 transition hover:text-brand"
              >
                <TypeText text="Full calendar →" start={INTRO_END + 0.22} play={intro} />
              </Link>
            </div>
            <Tabs
              className="mt-2.5"
              ariaLabel="Filter today's sessions"
              value={todayTab}
              onChange={setTodayTab}
              tabs={[
                { id: "all", label: "All", count: sessionsToday.length },
                { id: "upcoming", label: "Upcoming", count: upcomingToday.length },
                { id: "completed", label: "Completed", count: completedToday.length },
                { id: "trials", label: "Trials", count: trialsToday.length },
              ]}
            />
            <div className="mt-2.5 flex min-h-0 flex-1 flex-col">
              {todayTab === "trials" ? (
                trialsToday.length === 0 ? (
                  <CompactEmpty
                    icon={<GraduationCap className="size-4" aria-hidden="true" />}
                    text="No trial lessons booked today."
                  />
                ) : (
                  trialsToday.map((trial, rowIndex) => (
                    <div key={trial.id} className="flex h-[34px] items-center gap-2.5">
                      <span className="size-[18px] shrink-0 rounded-full border-[1.6px] border-brand/70" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-[13.5px]">
                        <TypeText
                          text={`Trial · ${trial.name}${trial.level ? ` (${trial.level})` : ""}`}
                          start={plan.trialRow(rowIndex)}
                          play={intro}
                        />
                      </span>
                      {trial.time && (
                        <span className="text-[12px] text-muted tabular">
                          <TypeText text={trial.time} start={plan.trialRow(rowIndex) + 0.05} play={intro} />
                        </span>
                      )}
                      <StatusPill tone="info" className="h-6 px-2">
                        <TypeText text="Trial" start={plan.trialRow(rowIndex) + 0.08} play={intro} />
                      </StatusPill>
                    </div>
                  ))
                )
              ) : todayRowsCount === 0 ? (
                <CompactEmpty
                  icon={<BookOpenCheck className="size-4" aria-hidden="true" />}
                  text={
                    todayTab === "completed"
                      ? "Nothing completed yet today — tick a session off to see it here."
                      : "No sessions on the calendar today."
                  }
                  href={todayTab === "completed" ? "/sessions" : "/sessions?new=1"}
                  linkLabel={todayTab === "completed" ? "Open the calendar →" : "Book a session →"}
                />
              ) : (
                sessionsToday
                  .filter((s) =>
                    todayTab === "upcoming"
                      ? s.status === "scheduled"
                      : todayTab === "completed"
                        ? s.status === "completed"
                        : true,
                  )
                  .slice(0, 5)
                  .map((session, rowIndex) => {
                    const student = state.students.find((s) => s.id === session.studentId);
                    const materials = student
                      ? pendingMaterialsFor(state.materials, student.id, now)
                      : [];
                    const done = session.status === "completed";
                    const tone = done ? "ok" : materials.length > 0 ? "danger" : "brand";
                    const label = done
                      ? "Completed"
                      : materials.length > 0
                        ? "Needs prep"
                        : "Scheduled";
                    const rowStart = plan.sessionRow(rowIndex);
                    return (
                      <div key={session.id} className="flex h-[34px] items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            toggleSessionDone(session.id);
                            toast.notify(
                              done ? "Session reopened" : "Session completed",
                              `${student ? firstName(student.name) : "Session"} · ${session.topic}`,
                            );
                          }}
                          aria-label={
                            done
                              ? `Reopen ${student?.name ?? "session"} at ${fmtTime(session.startsAt)}`
                              : `Mark ${student?.name ?? "session"} at ${fmtTime(session.startsAt)} complete`
                          }
                          aria-pressed={done}
                          className="grid size-[18px] shrink-0 place-items-center rounded-full transition active:scale-90"
                        >
                          {done ? (
                            <span className="grid size-[18px] place-items-center rounded-full bg-brand text-white">
                              <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                            </span>
                          ) : (
                            <span className="size-[18px] rounded-full border-[1.6px] border-ink/45 bg-white/30 transition hover:border-brand" />
                          )}
                        </button>
                        <span className="min-w-0 flex-1 truncate text-[13.5px]">
                          <TypeText text={student?.name ?? "Student"} start={rowStart} play={intro} />
                          <span className="text-muted">
                            <TypeText text={` · ${session.topic}`} start={rowStart + 0.05} play={intro} />
                          </span>
                        </span>
                        <span className="hidden text-[12px] text-muted tabular sm:inline">
                          <TypeText text={fmtTime(session.startsAt)} start={rowStart + 0.08} play={intro} />
                        </span>
                        <StatusPill tone={tone} className="h-6 px-2">
                          <TypeText text={label} start={rowStart + 0.12} play={intro} />
                        </StatusPill>
                      </div>
                    );
                  })
              )}
            </div>
          </Card>
        </IntroRise>

        <IntroRise distance={12} duration={0.4} delay={INTRO_END + 0.24} play={intro}>
          <Card className="flex h-full flex-col p-[18px] lg:h-[291px]">
            <div className="flex items-center justify-between gap-2">
              <TypeText
                as="h3"
                className="section-title"
                text="Teaching load"
                start={INTRO_END + 0.26}
                play={intro}
              />
              <Dropdown
                value={weekOffset}
                options={weekOptions}
                onChange={setWeekOffset}
                ariaLabel="Choose teaching week"
                menuWidth={160}
              />
            </div>
            <WorkloadChart
              days={load}
              play={intro}
              settled={settled}
              captionStart={plan.workloadCaption}
            />
          </Card>
        </IntroRise>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat card                                                           */
/* ------------------------------------------------------------------ */

/** Direction of a percentage change, for the trend glyph. */
function trendDir(pct: number | null): "up" | "down" | "flat" {
  if (pct === null || pct === 0) return "flat";
  return pct > 0 ? "up" : "down";
}

/** The sentence under each card, in the same voice for all four. */
function trendLabel(pct: number | null, tail: string): string {
  if (pct === null) return "No prior data yet";
  if (pct === 0) return `No change ${tail}`;
  return `${Math.abs(pct)}% ${pct > 0 ? "increase" : "decrease"} ${tail}`;
}

function MoneyValue({ amount, play = true }: { amount: number; play?: boolean }) {
  const { whole, cents } = moneyParts(amount);
  const numeric = Number(whole.replace(/[^\d]/g, "")) || 0;
  const prefix = whole.startsWith("$")
    ? "$"
    : whole.startsWith("€")
      ? "€"
      : whole.startsWith("£")
        ? "£"
        : "";
  const [counting, setCounting] = useState(false);
  // Cents appear when the figure starts moving, not before. `CountUp`'s `onStart`
  // fires as soon as the tween is scheduled — long before its own delay elapses —
  // so the reveal is keyed to `play` plus that delay instead.
  useEffect(() => {
    if (!play) {
      setCounting(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setCounting(true), 0.05 * INTRO_TEMPO * 1000 + 30);
    return () => window.clearTimeout(timer);
  }, [play]);
  return (
    <span className="flex items-baseline text-[28px] leading-none font-bold tracking-[-0.01em] text-ink tabular">
      <CountUp
        to={numeric}
        prefix={prefix}
        separator=","
        duration={0.55 * INTRO_TEMPO}
        delay={0.05 * INTRO_TEMPO}
        startWhen={play}
      />
      {/* Cents only exist once the figure is actually moving. While the card is
          first drawn it must read `$0`, not `$0` plus a floating `00`. */}
      <span
        data-cents={counting ? "shown" : "hidden"}
        aria-hidden={!counting}
        className="ml-0.5 -translate-y-2 text-[12px] leading-none font-semibold text-ink/45"
        style={{ opacity: counting ? 1 : 0 }}
      >
        {cents}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Gauge                                                               */
/* ------------------------------------------------------------------ */

const CX = 200;
const CY = 178;
const R = 132;

function polar(pct: number, radius = R) {
  const angle = Math.PI * (1 - pct / 100);
  return { x: CX + radius * Math.cos(angle), y: CY - radius * Math.sin(angle) };
}

function arcPath(from: number, to: number, radius = R) {
  const a = polar(from, radius);
  const b = polar(to, radius);
  const large = Math.abs(to - from) > 50 ? 1 : 0;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function Gauge({
  avgProgress,
  completed,
  delayed,
  onTrack,
  total,
  play = true,
  settled = true,
  legendStart = INTRO_END + 0.1,
}: {
  avgProgress: number;
  completed: number;
  delayed: number;
  onTrack: number;
  total: number;
  play?: boolean;
  settled?: boolean;
  /** base seconds at which the legend labels type in */
  legendStart?: number;
}) {
  const reduce = useReducedMotion();
  const safe = Math.max(1, total);
  const green = (completed / safe) * 100;
  const yellow = (delayed / safe) * 100;
  const orange = (onTrack / safe) * 100;
  const gap = 0.8;
  const segments = [
    { from: 0, to: Math.max(0, green - gap), color: "#1a932e" },
    { from: green + gap, to: green + yellow - gap, color: "#e5ae21" },
    { from: green + yellow + gap, to: green + yellow + orange, color: "#e65f2b" },
  ].filter((s) => s.to > s.from);

  const ticks = Array.from({ length: 56 }, (_, i) => {
    const pct = (i / 55) * 100;
    const outer = polar(pct, R + 22);
    const inner = polar(pct, R + 13);
    return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y };
  });

  return (
    <>
      <div className="relative mx-auto mt-1 w-full max-w-[400px]">
        <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label={`Average plan progress ${avgProgress}%. ${completed} completed, ${delayed} delayed, ${onTrack} on track of ${total} students.`}>
          <path d={arcPath(0, 100)} fill="none" stroke="#06060614" strokeWidth={12} />
          {/* The arcs only exist once the type-on wave is over, so the gauge
              draws itself afterwards instead of competing with the text. */}
          {settled &&
            segments.map((seg, i) => (
              <motion.path
                key={`${seg.from}-${seg.to}`}
                d={arcPath(seg.from, seg.to)}
                fill="none"
                stroke={seg.color}
                strokeWidth={12}
                initial={{ pathLength: reduce ? 1 : 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75 * INTRO_TEMPO, delay: 0.1 * i * INTRO_TEMPO, ease: [0.23, 1, 0.32, 1] }}
              />
            ))}
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#060606"
              strokeOpacity={0.22}
              strokeWidth={1}
            />
          ))}
          {[
            { pct: 0, r: R + 28, dy: 2 },
            { pct: 25, r: R - 26, dy: 8 },
            { pct: 50, r: R - 26, dy: 8 },
            { pct: 100, r: R + 28, dy: 2 },
          ].map(({ pct, r, dy }) => {
            const p0 = polar(pct, r);
            return (
              <text
                key={pct}
                x={p0.x}
                y={p0.y + dy}
                textAnchor="middle"
                fontSize={9}
                fontWeight={600}
                fill="#060606"
                fillOpacity={0.55}
              >
                {pct}
              </text>
            );
          })}
          <text x={CX} y={CY - 24} textAnchor="middle" fontSize={28} fontWeight={700} fill="#060606">
            {avgProgress}%
          </text>
          <text x={CX} y={CY - 4} textAnchor="middle" fontSize={13} fill="#060606" fillOpacity={0.42}>
            Avg. plan progress
          </text>
        </svg>
      </div>

      <dl className="mt-1 grid grid-cols-4 gap-1">
        {[
          { label: "Total", value: total, color: "#060606" },
          { label: "Completed", value: completed, color: "#1a932e" },
          { label: "Delayed", value: delayed, color: "#dfa510" },
          { label: "On track", value: onTrack, color: "#e65f2b" },
        ].map((item) => (
          <div key={item.label} className="min-w-0">
            <dd
              className="text-[22px] leading-tight font-semibold tracking-[-0.01em] tabular"
              style={{ color: item.color }}
            >
              {item.value}
            </dd>
            <dt className="truncate text-[12px] leading-tight text-ink/55" title={item.label}>
              <TypeText text={item.label} start={legendStart} play={play} />
            </dt>
          </div>
        ))}
      </dl>
      <span className="sr-only">Delayed includes at-risk students.</span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Workload                                                            */
/* ------------------------------------------------------------------ */

function WorkloadChart({
  days,
  play = true,
  settled = true,
  captionStart = INTRO_END + 0.32,
}: {
  days: WeekdayLoad[];
  play?: boolean;
  settled?: boolean;
  /** base seconds at which the caption types in */
  captionStart?: number;
}) {
  const max = Math.max(...days.map((d) => d.hours), 1);
  const total = Math.round(days.reduce((sum, d) => sum + d.hours, 0) * 10) / 10;
  const reduce = useReducedMotion();

  // An empty week draws seven zero dots over a flex-1 body, which reads as a
  // mostly blank card. Say it once instead of seven times.
  if (total === 0) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-2 py-6">
        <div className="flex items-center justify-between gap-1 px-1" aria-hidden="true">
          {days.map((day) => (
            <div key={day.iso} className="flex flex-col items-center gap-1.5">
              <span className="size-[22px] rounded-full border border-dashed border-ink/25" />
              <span
                className={
                  day.isToday
                    ? "rounded-full bg-white px-1.5 text-[12px] font-semibold text-ink"
                    : "text-[12px] text-ink/40"
                }
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[12.5px] text-muted">
          <TypeText text="Nothing booked this week yet." start={captionStart} play={play} />
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-end">
      <div className="flex flex-1 items-end justify-between gap-1 px-1 pt-4">
        {days.map((day, index) => {
          const isMax = day.hours === max && day.hours > 0;
          const dots = day.hours === 0 ? 1 : clamp(Math.ceil(day.hours / 1.5), 2, 6);
          return (
            <div key={day.iso} className="flex min-w-0 flex-col items-center gap-1.5">
              <div className="flex flex-col-reverse items-center gap-[5px]">
                {Array.from({ length: dots }, (_, i) => {
                  const filled = i === dots - 1;
                  return (
                    <motion.span
                      key={i}
                      initial={reduce || !settled ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                      animate={settled ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                      transition={{
                        delay: (0.04 * index + i * 0.03) * INTRO_TEMPO,
                        type: "spring",
                        stiffness: 260,
                        damping: 22,
                      }}
                      className={
                        filled
                          ? "grid size-[26px] place-items-center rounded-full text-[11px] font-bold text-white tabular"
                          : "size-[26px] rounded-full border border-ink bg-white/25"
                      }
                      style={
                        filled
                          ? { backgroundColor: isMax ? "#e65f2b" : day.hours === 0 ? "#b9aca4" : "#060606" }
                          : undefined
                      }
                      title={`${day.label}: ${day.hours}h`}
                    >
                      {filled ? (day.hours === 0 ? "0" : pad2(Math.round(day.hours))) : null}
                    </motion.span>
                  );
                })}
              </div>
              <span
                className={
                  day.isToday
                    ? "rounded-full bg-white px-1.5 text-[12px] font-semibold text-ink"
                    : "text-[12px] text-ink/60"
                }
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex items-center justify-between text-[11px] text-muted">
        <span>
          <TypeText text={`${total}h booked this week`} start={captionStart} play={play} />
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
          <TypeText text="Busiest day" start={INTRO_END + 0.32} play={play} />
        </span>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function CompactEmpty({
  icon,
  text,
  href = "/sessions",
  linkLabel = "Open the calendar →",
}: {
  icon: ReactNode;
  text: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
      <span className="grid size-9 place-items-center rounded-full bg-white text-brand" aria-hidden="true">
        {icon}
      </span>
      <p className="max-w-[36ch] text-[12.5px] text-muted">{text}</p>
      <Link to={href} className="text-[12px] font-semibold text-ink/60 hover:text-brand">
        {linkLabel}
      </Link>
    </div>
  );
}

/**
 * The student summary on a brand-new studio: no table, no dangling column
 * headers, just the one action that fills the page.
 */
function StudentsEmpty({ className }: { className?: string }) {
  return (
    <EmptyState
      className={className}
      icon={<Users className="size-5" aria-hidden="true" />}
      title="No students yet"
      description="Add your first student and their lessons, payments and progress will fill this page."
      action={
        <Link to="/students?new=1" className={buttonClass("brand", "sm")}>
          <Plus className="size-4" aria-hidden="true" />
          Add a student
        </Link>
      }
    />
  );
}
