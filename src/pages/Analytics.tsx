import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  ChartLine,
  Clock,
  GraduationCap,
  Minus,
  Users,
  Wallet,
} from "lucide-react";
import MetricCard, { type MetricEvent, type MetricPoint } from "@/components/kokonutui/metric-card";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { Avatar, Card, Dropdown, EmptyState, LinearBar } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { cefrDistribution, deliveredHours, monthlySeries, trialSummary } from "@/lib/selectors";
import { CEFR_META } from "@/lib/labels";
import {
  addDays,
  fmtHours,
  fmtMoney,
  pctChange,
  parseLocalDate,
  startOfDay,
  toISODate,
} from "@/lib/format";
import { PROGRAMMES } from "@/types";

const RANGE_OPTIONS = [
  { value: "6", label: "Last 6 months" },
  { value: "9", label: "Last 9 months" },
  { value: "12", label: "Last 12 months" },
];

const MODES = [
  { id: "revenue", label: "Revenue" },
  { id: "hours", label: "Hours" },
  { id: "both", label: "Both" },
] as const;

const MODE_HEX = { revenue: "#e65f2b", hours: "#2b5ce6", both: "#060606" } as const;

const PROGRAMME_SHORT: Record<string, string> = {
  "General English": "General",
  "Business English": "Business",
  Conversation: "Conversation",
  "Exam prep (IELTS)": "IELTS",
  "Kids & Teens": "Kids",
};

const BAR_TINTS = ["#e65f2b", "#8a8a8a", "#a08f86", "#b7a89e", "#cdc2bb"];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Analytics() {
  const { state } = useStore();
  const now = useMemo(() => new Date(), []);
  const [range, setRange] = useState("6");
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("both");

  const months = Number(range);
  const currency = state.settings.currency;

  const series = useMemo(() => monthlySeries(state, months, now), [state, months, now]);
  const thisMonth = series[series.length - 1];
  const lastMonth = series[series.length - 2];

  const revenue = thisMonth?.total ?? 0;
  const hours = thisMonth?.hours ?? 0;
  const revenueDelta = pctChange(revenue, lastMonth?.total ?? 0);
  const hoursDelta = pctChange(hours, lastMonth?.hours ?? 0);
  const effectiveRate = hours > 0 ? Math.round(revenue / hours) : 0;

  const trials = useMemo(() => trialSummary(state.trials), [state.trials]);

  const chartData = useMemo(
    () =>
      series.map((point) => ({
        label: point.label,
        full: point.full,
        revenue: point.total,
        hours: point.hours,
      })),
    [series],
  );

  const programmeRevenue = useMemo(() => {
    const byStudent = new Map(state.students.map((s) => [s.id, s.programme]));
    const totals = new Map<string, number>();
    for (const payment of state.payments) {
      const programme = byStudent.get(payment.studentId);
      if (!programme) continue;
      totals.set(programme, (totals.get(programme) ?? 0) + payment.amount);
    }
    return [...totals.entries()]
      .map(([programme, value]) => ({
        programme,
        short: PROGRAMME_SHORT[programme] ?? programme,
        value: Math.round(value),
      }))
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [state.payments, state.students]);

  const levels = useMemo(() => cefrDistribution(state.students), [state.students]);
  const maxLevel = Math.max(...levels.map((l) => l.count), 1);

  const topStudents = useMemo(() => {
    const paid = new Map<string, number>();
    for (const payment of state.payments) {
      paid.set(payment.studentId, (paid.get(payment.studentId) ?? 0) + payment.amount);
    }
    return state.students
      .map((student) => ({
        student,
        paid: Math.round(paid.get(student.id) ?? 0),
        hours: deliveredHours(state.sessions, { studentId: student.id }),
      }))
      .filter((row) => row.paid > 0)
      .sort((a, b) => b.paid - a.paid)
      .slice(0, 5);
  }, [state.payments, state.sessions, state.students]);
  const maxPaid = Math.max(...topStudents.map((row) => row.paid), 1);

  /** Average completed hours per weekday over the eight weeks ending today. */
  const rhythm = useMemo(() => {
    const from = startOfDay(addDays(now, -55));
    const minutes = new Array<number>(7).fill(0);
    for (const session of state.sessions) {
      if (session.status !== "completed") continue;
      const day = parseLocalDate(session.startsAt);
      if (day < from || day > now) continue;
      const weekday = (day.getDay() + 6) % 7;
      minutes[weekday] += session.durationMin;
    }
    return WEEKDAYS.map((label, i) => ({
      label,
      hours: Math.round((minutes[i] / 60 / 8) * 10) / 10,
    }));
  }, [state.sessions, now]);
  const rhythmMax = Math.max(...rhythm.map((d) => d.hours), 0.1);

  /** Daily revenue per programme for the Kokonut trend card. */
  const metric = useMemo(() => {
    const days = months * 30;
    const start = startOfDay(addDays(now, -(days - 1)));
    const startIso = toISODate(start);
    const endIso = toISODate(now);
    const programmeOf = new Map(state.students.map((s) => [s.id, s.programme as string]));
    const slotOf = new Map<string, number>(PROGRAMMES.map((p, i) => [p, i]));

    const perDay = new Map<string, number[]>();
    const totals = new Map<string, number>();
    for (const payment of state.payments) {
      if (payment.date < startIso || payment.date > endIso) continue;
      const programme = programmeOf.get(payment.studentId);
      const slot = programme === undefined ? undefined : slotOf.get(programme);
      if (slot === undefined) continue;
      const parts = perDay.get(payment.date) ?? new Array<number>(PROGRAMMES.length).fill(0);
      parts[slot] += payment.amount;
      perDay.set(payment.date, parts);
      totals.set(payment.date, (totals.get(payment.date) ?? 0) + payment.amount);
    }

    const data: MetricPoint[] = [];
    for (let i = 0; i < days; i++) {
      const iso = toISODate(addDays(start, i));
      data.push({ date: iso, parts: perDay.get(iso) ?? new Array<number>(PROGRAMMES.length).fill(0) });
    }

    const events: MetricEvent[] = [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([date]) => ({ date, label: "Package invoiced" }));

    return { data, events };
  }, [months, now, state.payments, state.students]);

  const hasPayments = state.payments.length > 0;
  const hasRhythm = rhythm.some((day) => day.hours > 0);
  const funnelSteps = [
    { label: "Scheduled", value: trials.total, tone: "#8a8a8a" },
    { label: "Delivered", value: trials.delivered, tone: "#2b5ce6" },
    { label: "Converted", value: trials.converted, tone: "#1a932e" },
  ];
  const funnelBase = Math.max(trials.total, 1);

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[68ch]">
            <h2 className="card-title leading-tight">Analytics</h2>
            <p className="mt-1.5 text-sm text-muted">
              How the studio is actually doing — earnings, hours, funnel and levels.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Dropdown
              value={range}
              options={RANGE_OPTIONS}
              onChange={setRange}
              ariaLabel="Reporting range"
              menuWidth={180}
            />
          </div>
        </div>
      </AnimatedContent>

      {/* KPI row */}
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi
          icon={<Wallet className="size-[16px]" strokeWidth={2} aria-hidden="true" />}
          tint="#e65f2b"
          label="Revenue this month"
          value={fmtMoney(revenue, currency)}
          delta={revenueDelta}
          caption={`vs ${fmtMoney(lastMonth?.total ?? 0, currency)} last month`}
          delay={0.02}
        />
        <Kpi
          icon={<Clock className="size-[16px]" strokeWidth={2} aria-hidden="true" />}
          tint="#2b5ce6"
          label="Hours delivered"
          value={fmtHours(hours)}
          delta={hoursDelta}
          caption={`vs ${fmtHours(lastMonth?.hours ?? 0)} last month`}
          delay={0.06}
        />
        <Kpi
          icon={<BarChart3 className="size-[16px]" strokeWidth={2} aria-hidden="true" />}
          tint="#1a932e"
          label="Effective hourly rate"
          value={hours > 0 ? `${fmtMoney(effectiveRate, currency)}/h` : "—"}
          delta={null}
          caption={
            hours > 0
              ? `${fmtMoney(revenue, currency)} over ${fmtHours(hours)} this month`
              : "No completed hours this month yet"
          }
          delay={0.1}
        />
        <Kpi
          icon={<GraduationCap className="size-[16px]" strokeWidth={2} aria-hidden="true" />}
          tint="#dfa510"
          label="Trial conversion"
          value={`${trials.conversionRate}%`}
          delta={null}
          caption={
            trials.delivered > 0
              ? `${trials.converted} of ${trials.delivered} delivered trials converted`
              : "No delivered trials to rate yet"
          }
          delay={0.14}
        />
      </section>

      {/* earnings + kokonut trend */}
      <div className="grid gap-5 lg:grid-cols-3">
        <AnimatedContent
          trigger="mount"
          distance={18}
          duration={0.5}
          delay={0.04}
          className="min-w-0 lg:col-span-2"
        >
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="section-title">Earnings &amp; hours</h3>
                <p className="mt-0.5 text-[11.5px] text-muted">
                  Invoiced revenue against completed teaching hours.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2.5 text-[11px] text-ink/60">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-[2px] bg-brand" aria-hidden="true" />
                    Revenue
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-[2px] w-3 rounded-full bg-info" aria-hidden="true" />
                    Hours
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Chart series"
                  className="flex items-center gap-0.5 rounded-full bg-white p-0.5 shadow-pill"
                >
                  {MODES.map((item) => {
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMode(item.id)}
                        className={`h-[26px] rounded-full px-2.5 text-[11.5px] font-semibold transition-colors ${
                          active ? "text-white" : "text-ink/60 hover:text-ink"
                        }`}
                        style={active ? { backgroundColor: MODE_HEX[item.id] } : undefined}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {hasPayments ? (
              <div className="mt-3 min-h-[210px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 6, right: 2, bottom: 0, left: 2 }}>
                    <CartesianGrid
                      vertical={false}
                      stroke="#060606"
                      strokeOpacity={0.08}
                      strokeDasharray="2 4"
                    />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "#797979" }}
                      dy={6}
                      interval="preserveStartEnd"
                    />
                    <YAxis yAxisId="money" hide domain={[0, "auto"]} />
                    <YAxis yAxisId="hours" orientation="right" hide domain={[0, "auto"]} />
                    {mode !== "hours" && (
                      <Bar
                        yAxisId="money"
                        dataKey="revenue"
                        name="Revenue"
                        fill="#e65f2b"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={36}
                        animationDuration={650}
                      />
                    )}
                    {mode !== "revenue" && (
                      <Line
                        yAxisId="hours"
                        type="monotone"
                        dataKey="hours"
                        name="Hours"
                        stroke="#2b5ce6"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "#2b5ce6", strokeWidth: 0 }}
                        activeDot={{ r: 4.5 }}
                        animationDuration={650}
                      />
                    )}
                    <Tooltip
                      cursor={{ fill: "rgba(6,6,6,0.04)" }}
                      content={<EarningsTip currency={currency} />}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<ChartLine className="size-5" aria-hidden="true" />}
                title="No payments logged yet"
                description="Log a package on the Payments page and this chart fills with monthly revenue and hours."
              />
            )}
          </Card>
        </AnimatedContent>

        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.08} className="min-w-0">
          {hasPayments ? (
            <MetricCard
              label="Monthly revenue"
              segments={PROGRAMMES.map((p) => PROGRAMME_SHORT[p] ?? p)}
              data={metric.data}
              events={metric.events}
              periods={[30, 90, months * 30]}
              defaultPeriod={30}
              format="currency"
              currency={currency}
              className="h-full max-w-none rounded-[14px] border-ink/10 bg-[rgb(255_255_255/0.341)] shadow-none"
            />
          ) : (
            <Card className="flex h-full flex-col p-[18px]">
              <h3 className="section-title">Monthly revenue</h3>
              <EmptyState
                className="mt-3"
                icon={<BarChart3 className="size-5" aria-hidden="true" />}
                title="Nothing to trend yet"
                description="The revenue trend appears as soon as the first package is logged."
              />
            </Card>
          )}
        </AnimatedContent>
      </div>

      {/* programme, levels, funnel */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatedContent trigger="scroll" distance={18} duration={0.5} threshold={0.05} className="min-w-0">
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="section-title">Revenue by programme</h3>
              <span className="text-[11px] text-muted tabular">lifetime</span>
            </div>
            {programmeRevenue.length > 0 ? (
              <ul className="mt-3.5 flex flex-col gap-2.5">
                {programmeRevenue.map((row, i) => (
                  <li key={row.programme} className="flex items-center gap-2.5">
                    <span className="w-[82px] shrink-0 text-[11.5px] text-ink/70" title={row.programme}>
                      {row.short}
                    </span>
                    <span className="h-[10px] min-w-0 flex-1 overflow-hidden rounded-full bg-ink/[0.06]">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${Math.max(3, (row.value / programmeRevenue[0].value) * 100)}%`,
                          backgroundColor: BAR_TINTS[i % BAR_TINTS.length],
                        }}
                      />
                    </span>
                    <span className="w-[54px] shrink-0 text-right text-[12px] font-semibold text-ink tabular">
                      {fmtMoney(row.value, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<Wallet className="size-5" aria-hidden="true" />}
                title="No revenue by programme"
                description="Payments are tagged to a student's programme, so this fills in with your first invoices."
              />
            )}
          </Card>
        </AnimatedContent>

        <AnimatedContent
          trigger="scroll"
          distance={18}
          duration={0.5}
          delay={0.04}
          threshold={0.05}
          className="min-w-0"
        >
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="section-title">CEFR levels</h3>
              <span className="text-[11px] text-muted tabular">{state.students.length} students</span>
            </div>
            {state.students.length > 0 ? (
              <div className="mt-4 flex flex-1 items-end justify-between gap-1.5">
                {levels.map((row) => (
                  <div key={row.level} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-ink/70 tabular">{row.count}</span>
                    <span
                      className="w-full rounded-t-[6px]"
                      style={{
                        height: `${Math.max(4, (row.count / maxLevel) * 96)}px`,
                        backgroundColor: row.count === 0 ? "rgba(6,6,6,0.08)" : CEFR_META[row.level].bg,
                      }}
                      title={`${CEFR_META[row.level].name}: ${row.count}`}
                    />
                    <span className="text-[11px] font-medium text-muted">{row.level}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<Users className="size-5" aria-hidden="true" />}
                title="No students yet"
                description="Levels appear once students are enrolled."
              />
            )}
          </Card>
        </AnimatedContent>

        <AnimatedContent
          trigger="scroll"
          distance={18}
          duration={0.5}
          delay={0.08}
          threshold={0.05}
          className="min-w-0"
        >
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="section-title">Trial funnel</h3>
              <span className="text-[11px] text-muted tabular">{trials.conversionRate}% converted</span>
            </div>
            {trials.total > 0 ? (
              <div className="mt-3.5 flex flex-col gap-3">
                {funnelSteps.map((step) => (
                  <div key={step.label}>
                    <div className="flex items-baseline justify-between text-[12px]">
                      <span className="text-ink/70">{step.label}</span>
                      <span className="font-semibold text-ink tabular">
                        {step.value}
                        <span className="ml-1.5 text-[11px] font-medium text-muted">
                          {Math.round((step.value / funnelBase) * 100)}%
                        </span>
                      </span>
                    </div>
                    <span className="mt-1 block h-[8px] w-full overflow-hidden rounded-full bg-ink/[0.06]">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${Math.max(2, (step.value / funnelBase) * 100)}%`,
                          backgroundColor: step.tone,
                        }}
                      />
                    </span>
                  </div>
                ))}
                <p className="mt-auto pt-1 text-[11.5px] text-muted">
                  {trials.lost} lost · {trials.scheduled} still scheduled · {trials.followUp} awaiting follow-up
                </p>
              </div>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<GraduationCap className="size-5" aria-hidden="true" />}
                title="No trials logged"
                description="Book a trial lesson to start the funnel."
              />
            )}
          </Card>
        </AnimatedContent>
      </div>

      {/* top students + rhythm */}
      <div className="grid gap-5 lg:grid-cols-3">
        <AnimatedContent
          trigger="scroll"
          distance={18}
          duration={0.5}
          threshold={0.05}
          className="min-w-0 lg:col-span-2"
        >
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="section-title">Top students</h3>
              <span className="text-[11px] text-muted tabular">by lifetime paid</span>
            </div>
            {topStudents.length > 0 ? (
              <ul className="mt-2">
                {topStudents.map(({ student, paid, hours: studentHours }) => (
                  <li
                    key={student.id}
                    className="flex items-center gap-3 border-t border-ink/[0.07] py-2.5 first:border-t-0"
                  >
                    <Avatar name={student.name} color={student.color} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{student.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <LinearBar
                          value={(paid / maxPaid) * 100}
                          color="#e65f2b"
                          height={5}
                          className="max-w-[220px]"
                          label={`${student.name} share of top-student revenue`}
                        />
                        <span className="shrink-0 text-[11px] text-muted tabular">
                          {fmtHours(studentHours)}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold text-ink tabular">
                      {fmtMoney(paid, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<Users className="size-5" aria-hidden="true" />}
                title="No paid students yet"
                description="Lifetime totals appear here once a student has paid for lessons."
              />
            )}
          </Card>
        </AnimatedContent>

        <AnimatedContent
          trigger="scroll"
          distance={18}
          duration={0.5}
          delay={0.05}
          threshold={0.05}
          className="min-w-0"
        >
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="section-title">Weekly rhythm</h3>
              <span className="shrink-0 text-[11px] text-muted">8 weeks</span>
            </div>
            {hasRhythm ? (
              <>
                <div className="mt-4 flex flex-1 items-end justify-between gap-1.5">
                  {rhythm.map((day) => {
                    const isMax = day.hours > 0 && day.hours === Math.max(...rhythm.map((d) => d.hours));
                    return (
                      <div key={day.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                        <span className="text-[10.5px] font-semibold text-ink/60 tabular">
                          {day.hours > 0 ? day.hours.toFixed(1) : "0"}
                        </span>
                        <span
                          className="w-full rounded-t-[5px]"
                          style={{
                            height: `${Math.max(4, (day.hours / rhythmMax) * 92)}px`,
                            backgroundColor: isMax ? "#e65f2b" : "rgba(6,6,6,0.14)",
                          }}
                          title={`${day.label}: ${day.hours}h average`}
                        />
                        <span className="text-[11px] text-muted">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
                  <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
                  Busiest weekday on average
                </p>
              </>
            ) : (
              <EmptyState
                className="mt-3"
                icon={<Clock className="size-5" aria-hidden="true" />}
                title="No sessions yet"
                description="Completed lessons build the weekly pattern."
              />
            )}
          </Card>
        </AnimatedContent>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* KPI card                                                            */
/* ------------------------------------------------------------------ */

function Kpi({
  icon,
  tint,
  label,
  value,
  delta,
  caption,
  delay,
}: {
  icon: React.ReactNode;
  tint: string;
  label: string;
  value: string;
  delta: number | null;
  caption: string;
  delay: number;
}) {
  return (
    <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={delay} className="min-w-0">
      <Card className="flex h-full flex-col gap-1 p-[15px]">
        <div className="flex items-center gap-2">
          <span
            className="grid size-[24px] shrink-0 place-items-center rounded-[9px] text-white"
            style={{ backgroundColor: tint }}
            aria-hidden="true"
          >
            {icon}
          </span>
          <p className="truncate text-[11.5px] text-ink/60" title={label}>
            {label}
          </p>
        </div>
        <p className="mt-1 text-[21px] leading-none font-bold tracking-[-0.01em] text-ink tabular">
          {value}
        </p>
        <div className="mt-1 flex items-start gap-1.5">
          {delta !== null && <DeltaChip delta={delta} />}
          <p className="min-w-0 text-[10.5px] leading-snug text-muted" title={caption}>
            {caption}
          </p>
        </div>
      </Card>
    </AnimatedContent>
  );
}

function DeltaChip({ delta }: { delta: number }) {
  const Icon = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus;
  const color = delta > 0 ? "#1a932e" : delta < 0 ? "#ee201c" : "#797979";
  return (
    <span
      className="inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold tabular"
      style={{ color }}
    >
      <Icon className="size-3" aria-hidden="true" />
      {delta > 0 ? "+" : ""}
      {delta}%
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltips                                                            */
/* ------------------------------------------------------------------ */

type TipProps = Partial<TooltipContentProps<number, string>> & { currency: string };

function EarningsTip({ active, payload, label, currency }: TipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const find = (key: string) => payload.find((entry) => entry.dataKey === key);
  const revenue = find("revenue");
  const hours = find("hours");
  return (
    <div className="rounded-[12px] border border-ink/10 bg-white/95 px-3 py-2 shadow-pop backdrop-blur">
      <p className="text-[11px] font-semibold text-ink/60">{label}</p>
      {revenue && (
        <p className="mt-1 flex items-center gap-2 text-[12px] tabular">
          <span className="size-2 rounded-[2px] bg-brand" aria-hidden="true" />
          <span className="text-ink/60">Revenue</span>
          <span className="ml-auto pl-3 font-semibold text-ink">
            {fmtMoney(Number(revenue.value), currency)}
          </span>
        </p>
      )}
      {hours && (
        <p className="mt-0.5 flex items-center gap-2 text-[12px] tabular">
          <span className="h-[2px] w-2 rounded-full bg-info" aria-hidden="true" />
          <span className="text-ink/60">Hours</span>
          <span className="ml-auto pl-3 font-semibold text-ink">
            {fmtHours(Number(hours.value))}
          </span>
        </p>
      )}
    </div>
  );
}

/* Kept warm for the CSS-bar card above; swap in a chart lib only if the palette grows. */
export function _analyticsTint(index: number) {
  return BAR_TINTS[index % BAR_TINTS.length];
}
