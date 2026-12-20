import { useId, useMemo, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormField,
  IconButton,
  ProgressRing,
  StatusPill,
  Tabs,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { StudentFormModal } from "@/pages/students/StudentFormModal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import {
  CEFR_META,
  MATERIAL_STATUS_META,
  PILL_TONE_HEX,
  PLAN_MODULE_STATUS_META,
  SESSION_STATUS_META,
  SKILL_COLORS,
  STUDENT_STATUS_META,
} from "@/lib/labels";
import {
  downloadText,
  fmtDay,
  fmtDaySmart,
  fmtHours,
  fmtMoney,
  fmtTime,
  monthKey,
  toISODate,
} from "@/lib/format";
import {
  deliveredHours,
  paymentsForStudent,
  sortSessionsByStart,
  studentBalanceHours,
  studentPaid,
} from "@/lib/selectors";
import { generatePlan, planMarkdown, planProgress, syncPlanProgress } from "@/lib/plans";
import {
  PAYMENT_METHODS,
  MATERIAL_TYPES,
  MATERIAL_STATUSES,
  SKILL_FOCUS,
} from "@/types";
import type {
  Material,
  MaterialStatus,
  MaterialType,
  Payment,
  PaymentMethod,
  Session,
  SessionStatus,
  SkillFocus,
  Student,
  StudyPlan,
} from "@/types";

const TAB_IDS = ["overview", "sessions", "payments", "materials", "plan"] as const;
type TabId = (typeof TAB_IDS)[number];

const SESSION_STATUS_OPTIONS: SessionStatus[] = [
  "scheduled",
  "completed",
  "cancelled",
  "no_show",
];

export function StudentDetail() {
  const { studentId } = useParams();
  const { state } = useStore();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);

  const student = state.students.find((s) => s.id === studentId);

  const tabParam = params.get("tab");
  const tab: TabId = TAB_IDS.includes(tabParam as TabId) ? (tabParam as TabId) : "overview";

  const setTab = (next: string) => {
    const nextParams = new URLSearchParams(params);
    if (next === "overview") nextParams.delete("tab");
    else nextParams.set("tab", next);
    setParams(nextParams, { replace: true });
  };

  if (!student) {
    return (
      <div className="flex flex-col gap-5">
        <Link
          to="/students"
          className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-ink/70 transition hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All students
        </Link>
        <EmptyState
          icon={<FileText className="size-5" aria-hidden="true" />}
          title="That student isn't here"
          description="The link may be old, or the student was deleted. Pick a learner from the roster."
          action={
            <Link
              to="/students"
              className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-semibold text-white"
            >
              Back to students
            </Link>
          }
        />
      </div>
    );
  }

  return <StudentDetailBody student={student} tab={tab} setTab={setTab} now={now} />;
}

function StudentDetailBody({
  student,
  tab,
  setTab,
  now,
}: {
  student: Student;
  tab: TabId;
  setTab: (next: string) => void;
  now: Date;
}) {
  const {
    state,
    addSession,
    updateSession,
    deleteSession,
    toggleSessionDone,
    addPayment,
    updatePayment,
    deletePayment,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    cycleMaterialStatus,
    savePlan,
    togglePlanModule,
  } = useStore();
  const toast = useToast();
  const currency = state.settings.currency;

  const [editOpen, setEditOpen] = useState(false);
  const [sessionForm, setSessionForm] = useState<{ open: boolean; session?: Session }>({ open: false });
  const [paymentForm, setPaymentForm] = useState<{ open: boolean; payment?: Payment }>({ open: false });
  const [materialForm, setMaterialForm] = useState<{ open: boolean; material?: Material }>({ open: false });
  const [sessionToDelete, setSessionToDelete] = useState<Session | undefined>(undefined);
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | undefined>(undefined);
  const [materialToDelete, setMaterialToDelete] = useState<Material | undefined>(undefined);
  const [regenOpen, setRegenOpen] = useState(false);

  const sessions = useMemo(
    () =>
      sortSessionsByStart(state.sessions.filter((s) => s.studentId === student.id)).reverse(),
    [state.sessions, student.id],
  );
  const payments = useMemo(
    () => paymentsForStudent(state.payments, student.id),
    [state.payments, student.id],
  );
  const materials = useMemo(
    () =>
      [...state.materials]
        .filter((m) => m.studentId === student.id)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [state.materials, student.id],
  );
  const plan = useMemo(
    () => state.plans.find((p) => p.studentId === student.id),
    [state.plans, student.id],
  );

  const delivered = deliveredHours(state.sessions, { studentId: student.id });
  const paid = studentPaid(state.payments, student.id);
  const balance = studentBalanceHours(state, student.id);
  const monthEarnings = payments
    .filter((p) => monthKey(p.date) === monthKey(now))
    .reduce((sum, p) => sum + p.amount, 0);

  const upcoming = sortSessionsByStart(
    state.sessions.filter(
      (s) =>
        s.studentId === student.id &&
        s.status === "scheduled" &&
        new Date(s.startsAt.replace("T", " ")).getTime() >= now.getTime(),
    ),
  ).slice(0, 3);

  const pendingMaterials = materials
    .filter((m) => m.status !== "ready")
    .slice(0, 4);

  const balanceTone = balance <= 0 ? "danger" : balance <= 2 ? "warn" : "ok";
  const statusMeta = STUDENT_STATUS_META[student.status];
  const cefr = CEFR_META[student.currentLevel];

  const openSessionCreate = () => {
    setSessionForm({ open: true });
    if (tab !== "sessions") setTab("sessions");
  };
  const openPaymentCreate = () => {
    setPaymentForm({ open: true });
    if (tab !== "payments") setTab("payments");
  };

  const generateAndSavePlan = () => {
    const fresh = syncPlanProgress(
      generatePlan({
        studentName: student.name,
        studentId: student.id,
        startLevel: student.startLevel,
        weeklyHours: student.weeklyHours,
        weakPoints: student.weakPoints,
        strongPoints: student.strongPoints,
        notes: student.goals,
        source: "manual",
      }),
      0,
    );
    savePlan(fresh);
    toast.notify(
      plan ? "Plan regenerated" : "Study plan created",
      `${student.name} · ${fresh.totalWeeks} weeks · ${fresh.weeklyHours} h/week`,
    );
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      {/* hero */}
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-3">
          <Link
            to="/students"
            className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-ink/65 transition hover:text-brand"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All students
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <span
                className="grid size-16 shrink-0 place-items-center rounded-full text-[21px] font-bold text-[#221820]"
                style={{ backgroundColor: student.color }}
                aria-hidden="true"
              >
                {student.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join("")
                  .toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="card-title leading-tight">{student.name}</h2>
                  <StatusPill tone={statusMeta.tone}>{statusMeta.label}</StatusPill>
                </div>
                <p className="mt-1 text-[13px] text-ink/70">
                  {student.programme} · {student.startLevel} → {student.targetLevel} · {cefr.name}
                  <span className="text-muted"> — student since {fmtDay(student.startDate)}</span>
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  <span className="font-semibold text-ink/70 tabular">
                    {fmtMoney(student.hourlyRate, currency)}/h
                  </span>
                  <span className="mx-1.5">·</span>
                  {fmtHours(student.weeklyHours)} / week
                  <span className="mx-1.5">·</span>
                  {student.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit
              </Button>
              <Button variant="secondary" size="sm" onClick={openPaymentCreate}>
                <Wallet className="size-3.5" aria-hidden="true" />
                Log payment
              </Button>
              <Button variant="secondary" size="sm" onClick={openSessionCreate}>
                <Plus className="size-3.5" aria-hidden="true" />
                Add session
              </Button>
              <Link
                to="/plans"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-ink shadow-pill transition hover:bg-[#fffdfb]"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                Open plan
              </Link>
            </div>
          </div>
        </div>
      </AnimatedContent>

      {/* overview strip */}
      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.04}>
        <Card className="grid grid-cols-2 divide-ink/10 p-1 sm:grid-cols-4 sm:divide-x">
          <OverviewCell
            label="Hours taught"
            value={<span className="tabular">{fmtHours(delivered)}</span>}
            caption={`${sessions.filter((s) => s.status === "completed").length} lessons delivered`}
          />
          <OverviewCell
            label="Paid"
            value={<span className="tabular">{fmtMoney(paid, currency)}</span>}
            caption={`${payments.length} payment${payments.length === 1 ? "" : "s"} logged`}
          />
          <OverviewCell
            label="Balance"
            value={
              <span className="tabular" style={{ color: PILL_TONE_HEX[balanceTone] }}>
                {balance > 0 ? fmtHours(balance) : `${fmtHours(Math.abs(balance))} due`}
              </span>
            }
            caption={balance > 0 ? "Hours left in the package" : "Package used up — invoice next"}
          />
          <OverviewCell
            label="This month"
            value={<span className="tabular">{fmtMoney(monthEarnings, currency)}</span>}
            caption="Earned from this student"
          />
        </Card>
      </AnimatedContent>

      {/* tabs */}
      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.08}>
        <Tabs
          ariaLabel="Student sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "sessions", label: "Sessions", count: sessions.length },
            { id: "payments", label: "Payments", count: payments.length },
            { id: "materials", label: "Materials", count: materials.length },
            { id: "plan", label: "Plan", count: plan?.modules.length ?? 0 },
          ]}
        />
      </AnimatedContent>

      {tab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <Card className="p-[18px]">
              <h3 className="section-title">Goals</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed whitespace-pre-line text-ink/80">
                {student.goals.trim() || "No goals captured yet — edit the student to add them."}
              </p>
              {student.notes && (
                <p className="mt-3 rounded-[10px] bg-white/45 px-3 py-2 text-[12.5px] leading-relaxed text-muted">
                  {student.notes}
                </p>
              )}
            </Card>

            <Card className="p-[18px]">
              <h3 className="section-title">Strengths &amp; focus</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="mb-1.5 text-[10.5px] font-bold tracking-[0.1em] text-danger uppercase">
                    Weak points
                  </p>
                  {student.weakPoints.length === 0 ? (
                    <p className="text-[12.5px] text-muted">Nothing flagged yet.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {student.weakPoints.map((point) => (
                        <li
                          key={point}
                          className="rounded-[13px] bg-[#ee201c14] px-2.5 py-1 text-[11.5px] font-medium text-[#b31a17]"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="mb-1.5 text-[10.5px] font-bold tracking-[0.1em] text-ok uppercase">
                    Strong points
                  </p>
                  {student.strongPoints.length === 0 ? (
                    <p className="text-[12.5px] text-muted">Nothing logged yet.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {student.strongPoints.map((point) => (
                        <li
                          key={point}
                          className="rounded-[13px] bg-[#1a932e14] px-2.5 py-1 text-[11.5px] font-medium text-[#147a26]"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-[18px]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="section-title">Upcoming sessions</h3>
                <button
                  type="button"
                  onClick={openSessionCreate}
                  className="text-[12px] font-semibold text-ink/60 transition hover:text-brand"
                >
                  Book one
                </button>
              </div>
              {upcoming.length === 0 ? (
                <div className="mt-3 flex items-center gap-2.5 rounded-[10px] bg-white/45 px-3 py-3 text-[12.5px] text-muted">
                  <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                  Nothing booked — add a session to keep the path moving.
                </div>
              ) : (
                <ul className="mt-2 flex flex-col">
                  {upcoming.map((session) => (
                    <li
                      key={session.id}
                      className="flex items-center gap-3 border-t border-ink/8 py-2.5 first:border-t-0"
                    >
                      <span className="flex w-[86px] shrink-0 flex-col">
                        <span className="text-[12.5px] font-semibold text-ink tabular">
                          {fmtDaySmart(session.startsAt, now)}
                        </span>
                        <span className="text-[11.5px] text-muted tabular">
                          {fmtTime(session.startsAt)}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px]">{session.topic}</span>
                        <SkillPill skill={session.skillFocus} />
                      </span>
                      <StatusPill tone={SESSION_STATUS_META[session.status].tone}>
                        {SESSION_STATUS_META[session.status].label}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="flex flex-col gap-5">
            <Card className="p-[18px]">
              <h3 className="section-title">Plan progress</h3>
              {plan ? (
                <>
                  <div className="mt-3 flex items-center gap-3">
                    <ProgressRing
                      value={planProgress(plan)}
                      color={PILL_TONE_HEX.brand}
                      size={56}
                      stroke={4.4}
                      label={`Plan progress ${planProgress(plan)}%`}
                    />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-ink">
                        {plan.startLevel} → {plan.targetLevel}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-muted tabular">
                        {plan.totalWeeks} weeks · {fmtHours(plan.totalHours)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-[10px] bg-white/45 px-3 py-2.5">
                    <p className="text-[10.5px] font-bold tracking-[0.08em] text-muted uppercase">
                      Current module
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-ink">
                      {plan.modules.find((m) => m.status === "current")?.title ??
                        plan.modules[plan.modules.length - 1]?.title ??
                        "Plan complete"}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] text-muted">
                      {plan.modules.find((m) => m.status === "current")?.focus ??
                        "Every module is ticked off — time for a new target."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("plan")}
                    className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink/60 transition hover:text-brand"
                  >
                    Open plan tab
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-2 text-[12.5px] text-muted">
                    No study plan yet — generate one from the intake to track modules.
                  </p>
                  <Button
                    variant="brand"
                    size="sm"
                    className="mt-3"
                    onClick={generateAndSavePlan}
                  >
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Generate plan
                  </Button>
                </>
              )}
            </Card>

            <Card className="p-[18px]">
              <h3 className="section-title">Recent payments</h3>
              {payments.length === 0 ? (
                <p className="mt-2 text-[12.5px] text-muted">No payments logged yet.</p>
              ) : (
                <ul className="mt-1.5 flex flex-col">
                  {payments.slice(0, 3).map((payment) => (
                    <li
                      key={payment.id}
                      className="flex items-center justify-between gap-2 border-t border-ink/8 py-2 first:border-t-0"
                    >
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-medium text-ink tabular">
                          {fmtMoney(payment.amount, currency)}
                        </span>
                        <span className="block truncate text-[11.5px] text-muted">
                          {fmtDay(payment.date)} · {payment.method}
                        </span>
                      </span>
                      {payment.hoursPurchased ? (
                        <StatusPill tone="neutral" className="h-6 px-2">
                          {fmtHours(payment.hoursPurchased)}
                        </StatusPill>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-[18px]">
              <h3 className="section-title">Materials to prepare</h3>
              {pendingMaterials.length === 0 ? (
                <p className="mt-2 text-[12.5px] text-muted">Everything is ready. Nice.</p>
              ) : (
                <ul className="mt-1.5 flex flex-col">
                  {pendingMaterials.map((material) => (
                    <li
                      key={material.id}
                      className="flex items-center justify-between gap-2 border-t border-ink/8 py-2 first:border-t-0"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] text-ink">{material.title}</span>
                        <span className="block text-[11.5px] text-muted">
                          {material.type} · due {fmtDay(material.dueDate)}
                        </span>
                      </span>
                      <StatusPill tone={MATERIAL_STATUS_META[material.status].tone} className="h-6 px-2">
                        {MATERIAL_STATUS_META[material.status].label}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === "sessions" && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="section-title">Sessions</h3>
              <p className="mt-0.5 text-[12px] text-muted">
                {fmtHours(delivered)} delivered · {upcoming.length} booked
              </p>
            </div>
            <Button variant="brand" size="sm" onClick={openSessionCreate}>
              <Plus className="size-3.5" aria-hidden="true" />
              Add session
            </Button>
          </div>

          {sessions.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-5" aria-hidden="true" />}
              title="No sessions yet"
              description="Log the first lesson to start tracking delivered hours and balance."
              action={
                <Button variant="brand" size="sm" onClick={openSessionCreate}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add session
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {sessions.map((session) => {
                const done = session.status === "completed";
                return (
                  <li
                    key={session.id}
                    className="flex flex-col gap-2.5 rounded-[12px] border border-ink/8 bg-white/40 p-3 sm:flex-row sm:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        toggleSessionDone(session.id);
                        toast.notify(
                          done ? "Session reopened" : "Session completed",
                          `${fmtDay(session.startsAt)} · ${session.topic}`,
                        );
                      }}
                      aria-label={done ? "Mark session as not done" : "Mark session complete"}
                      aria-pressed={done}
                      className="grid size-6 shrink-0 place-items-center rounded-full transition active:scale-90"
                    >
                      {done ? (
                        <span className="grid size-6 place-items-center rounded-full bg-ok text-white">
                          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="size-6 rounded-full border-[1.6px] border-ink/35 bg-white/40 transition hover:border-brand" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-ink">{session.topic}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted tabular">
                        {fmtDay(session.startsAt)} · {fmtTime(session.startsAt)} ·{" "}
                        {session.durationMin} min
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <SkillPill skill={session.skillFocus} />
                      <StatusPill tone={SESSION_STATUS_META[session.status].tone}>
                        {SESSION_STATUS_META[session.status].label}
                      </StatusPill>
                    </div>

                    <div className="flex items-center gap-1">
                      <IconButton
                        label="Edit session"
                        className="size-8"
                        onClick={() => setSessionForm({ open: true, session })}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </IconButton>
                      <IconButton
                        label="Delete session"
                        className="size-8 text-danger hover:bg-[#ee201c1f]"
                        onClick={() => setSessionToDelete(session)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </IconButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {tab === "payments" && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="section-title">Payments</h3>
              <p className="mt-0.5 text-[12px] text-muted tabular">
                {fmtMoney(paid, currency)} paid ·{" "}
                <span style={{ color: PILL_TONE_HEX[balanceTone] }}>
                  {balance > 0 ? `${fmtHours(balance)} left` : `${fmtHours(Math.abs(balance))} due`}
                </span>
              </p>
            </div>
            <Button variant="brand" size="sm" onClick={openPaymentCreate}>
              <Plus className="size-3.5" aria-hidden="true" />
              Log payment
            </Button>
          </div>

          {payments.length === 0 ? (
            <EmptyState
              icon={<Wallet className="size-5" aria-hidden="true" />}
              title="No payments logged"
              description="Record a package so the balance shows how many hours are left."
              action={
                <Button variant="brand" size="sm" onClick={openPaymentCreate}>
                  <Plus className="size-4" aria-hidden="true" />
                  Log payment
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {payments.map((payment) => (
                <li
                  key={payment.id}
                  className="flex flex-col gap-2 rounded-[12px] border border-ink/8 bg-white/40 p-3 sm:flex-row sm:items-center"
                >
                  <span className="w-[92px] shrink-0 text-[12px] text-muted tabular">
                    {fmtDay(payment.date)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-ink tabular">
                      {fmtMoney(payment.amount, currency)}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">
                      {payment.method}
                      {payment.hoursPurchased ? ` · ${fmtHours(payment.hoursPurchased)} purchased` : ""}
                      {payment.note ? ` · ${payment.note}` : ""}
                    </span>
                  </span>
                  <div className="flex items-center gap-1">
                    <IconButton
                      label="Edit payment"
                      className="size-8"
                      onClick={() => setPaymentForm({ open: true, payment })}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label="Delete payment"
                      className="size-8 text-danger hover:bg-[#ee201c1f]"
                      onClick={() => setPaymentToDelete(payment)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "materials" && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="section-title">Materials</h3>
              <p className="mt-0.5 text-[12px] text-muted">
                {materials.filter((m) => m.status === "ready").length} ready ·{" "}
                {materials.filter((m) => m.status !== "ready").length} to prepare
              </p>
            </div>
            <Button variant="brand" size="sm" onClick={() => setMaterialForm({ open: true })}>
              <Plus className="size-3.5" aria-hidden="true" />
              Add material
            </Button>
          </div>

          {materials.length === 0 ? (
            <EmptyState
              icon={<FileText className="size-5" aria-hidden="true" />}
              title="No materials yet"
              description="Add worksheets, slides or audio so prep is visible before the lesson."
              action={
                <Button
                  variant="brand"
                  size="sm"
                  onClick={() => setMaterialForm({ open: true })}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add material
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {materials.map((material) => {
                const overdue =
                  material.status !== "ready" &&
                  material.dueDate < toISODate(new Date());
                return (
                  <li
                    key={material.id}
                    className="flex flex-col gap-2 rounded-[12px] border border-ink/8 bg-white/40 p-3 sm:flex-row sm:items-center"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-ink">
                        {material.title}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-muted">
                        {material.type} ·{" "}
                        <span className={overdue ? "font-semibold text-danger" : ""}>
                          due {fmtDay(material.dueDate)}
                          {overdue ? " · overdue" : ""}
                        </span>
                      </span>
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {material.link && (
                        <a
                          href={material.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink/60 transition hover:text-brand"
                        >
                          Link
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        aria-label={`Advance ${material.title} status`}
                        title="Advance status"
                        className="rounded-[20px] transition hover:opacity-80"
                        onClick={() => {
                          cycleMaterialStatus(material.id);
                          toast.notify("Material updated", `${material.title} · next stage`);
                        }}
                      >
                        <StatusPill tone={MATERIAL_STATUS_META[material.status].tone}>
                          {MATERIAL_STATUS_META[material.status].label}
                        </StatusPill>
                      </button>
                      <IconButton
                        label="Edit material"
                        className="size-8"
                        onClick={() => setMaterialForm({ open: true, material })}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </IconButton>
                      <IconButton
                        label="Delete material"
                        className="size-8 text-danger hover:bg-[#ee201c1f]"
                        onClick={() => setMaterialToDelete(material)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </IconButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {tab === "plan" && (
        <PlanTab
          student={student}
          plan={plan}
          currency={currency}
          onGenerate={generateAndSavePlan}
          onRegenerate={() => setRegenOpen(true)}
          onToggleModule={(moduleId) => {
            if (!plan) return;
            togglePlanModule(plan.id, moduleId);
            toast.notify("Module updated", "Plan progress synced to the student");
          }}
        />
      )}

      {/* modals */}
      <StudentFormModal open={editOpen} onClose={() => setEditOpen(false)} student={student} />

      <SessionModal
        open={sessionForm.open}
        onClose={() => setSessionForm({ open: false })}
        studentId={student.id}
        session={sessionForm.session}
        onCreate={(input) => {
          addSession(input);
          toast.notify("Session added", `${fmtDay(input.startsAt)} · ${input.topic}`);
        }}
        onUpdate={(id, patch) => {
          updateSession(id, patch);
          toast.notify("Session updated", patch.topic ?? "Saved");
        }}
      />

      <PaymentModal
        open={paymentForm.open}
        onClose={() => setPaymentForm({ open: false })}
        studentId={student.id}
        payment={paymentForm.payment}
        currency={currency}
        onCreate={(input) => {
          addPayment(input);
          toast.notify("Payment logged", fmtMoney(input.amount, currency));
        }}
        onUpdate={(id, patch) => {
          updatePayment(id, patch);
          toast.notify("Payment updated", fmtMoney(patch.amount ?? 0, currency));
        }}
      />

      <MaterialModal
        open={materialForm.open}
        onClose={() => setMaterialForm({ open: false })}
        studentId={student.id}
        material={materialForm.material}
        onCreate={(input) => {
          addMaterial(input);
          toast.notify("Material added", input.title);
        }}
        onUpdate={(id, patch) => {
          updateMaterial(id, patch);
          toast.notify("Material updated", patch.title ?? "Saved");
        }}
        onDelete={(material) => setMaterialToDelete(material)}
      />

      <ConfirmDialog
        open={Boolean(sessionToDelete)}
        title="Delete this session?"
        description={
          sessionToDelete
            ? `${sessionToDelete.topic} on ${fmtDay(sessionToDelete.startsAt)} will be removed and delivered hours recalculated.`
            : ""
        }
        onClose={() => setSessionToDelete(undefined)}
        onConfirm={() => {
          if (!sessionToDelete) return;
          deleteSession(sessionToDelete.id);
          toast.notify("Session deleted", `${fmtDay(sessionToDelete.startsAt)} · ${sessionToDelete.topic}`);
          setSessionToDelete(undefined);
        }}
      />

      <ConfirmDialog
        open={Boolean(paymentToDelete)}
        title="Delete this payment?"
        description={
          paymentToDelete
            ? `${fmtMoney(paymentToDelete.amount, currency)} from ${fmtDay(paymentToDelete.date)} will be removed and the balance updated.`
            : ""
        }
        onClose={() => setPaymentToDelete(undefined)}
        onConfirm={() => {
          if (!paymentToDelete) return;
          deletePayment(paymentToDelete.id);
          toast.notify("Payment deleted", fmtMoney(paymentToDelete.amount, currency));
          setPaymentToDelete(undefined);
        }}
      />

      <ConfirmDialog
        open={Boolean(materialToDelete)}
        title="Delete this material?"
        description={materialToDelete ? `"${materialToDelete.title}" will be removed from prep.` : ""}
        onClose={() => setMaterialToDelete(undefined)}
        onConfirm={() => {
          if (!materialToDelete) return;
          deleteMaterial(materialToDelete.id);
          toast.notify("Material deleted", materialToDelete.title);
          setMaterialToDelete(undefined);
        }}
      />

      <ConfirmDialog
        open={regenOpen}
        title="Regenerate this plan?"
        description="The current modules and their progress will be replaced by a fresh plan built from the student's intake."
        confirmLabel="Regenerate plan"
        tone="brand"
        onClose={() => setRegenOpen(false)}
        onConfirm={() => {
          generateAndSavePlan();
          setRegenOpen(false);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview strip cell                                                 */
/* ------------------------------------------------------------------ */

function OverviewCell({
  label,
  value,
  caption,
}: {
  label: string;
  value: ReactNode;
  caption: string;
}) {
  return (
    <div className="min-w-0 px-[18px] py-3">
      <p className="truncate text-[10.5px] font-bold tracking-[0.08em] text-muted uppercase">
        {label}
      </p>
      <p className="mt-1 text-[20px] leading-none font-semibold tracking-[-0.01em] text-ink">
        {value}
      </p>
      <p className="mt-1 truncate text-[11px] text-muted">{caption}</p>
    </div>
  );
}

function SkillPill({ skill }: { skill: SkillFocus }) {
  return (
    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-ink/60">
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: SKILL_COLORS[skill] ?? "#797979" }}
        aria-hidden="true"
      />
      {skill}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Plan tab                                                            */
/* ------------------------------------------------------------------ */

function PlanTab({
  student,
  plan,
  currency,
  onGenerate,
  onRegenerate,
  onToggleModule,
}: {
  student: Student;
  plan?: StudyPlan;
  currency: string;
  onGenerate: () => void;
  onRegenerate: () => void;
  onToggleModule: (moduleId: string) => void;
}) {
  if (!plan) {
    return (
      <Card className="p-[18px]">
        <EmptyState
          icon={<Sparkles className="size-5" aria-hidden="true" />}
          title="No study plan yet"
          description={`Generate a ${student.weeklyHours} h/week path from ${student.startLevel} to its program target. Focus areas come from the student's weak and strong points.`}
          action={
            <Button variant="brand" size="sm" onClick={onGenerate}>
              <Sparkles className="size-4" aria-hidden="true" />
              Generate a plan
            </Button>
          }
        />
      </Card>
    );
  }

  const progress = planProgress(plan);

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-3 p-[18px]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <ProgressRing
              value={progress}
              color={PILL_TONE_HEX.brand}
              size={52}
              stroke={4.2}
              label={`Plan progress ${progress}%`}
            />
            <div>
              <h3 className="section-title">
                {plan.startLevel} → {plan.targetLevel} study plan
              </h3>
              <p className="mt-0.5 text-[12px] text-muted tabular">
                {plan.totalWeeks} weeks · {fmtHours(plan.totalHours)} · {plan.weeklyHours} h/week
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downloadText(`${student.name.replace(/\s+/g, "-").toLowerCase()}-plan.md`, planMarkdown(plan, currency), "text/markdown")}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Export markdown
            </Button>
            <Button variant="outline" size="sm" onClick={onRegenerate}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Regenerate
            </Button>
          </div>
        </div>
        <p className="rounded-[10px] bg-white/45 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink/75">
          {plan.summary}
        </p>
      </Card>

      <Card className="p-[18px]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="section-title">Modules</h3>
          <span className="text-[11.5px] text-muted tabular">
            {plan.modules.filter((m) => m.status === "done").length}/{plan.modules.length} done
          </span>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {plan.modules.map((module, index) => {
            const done = module.status === "done";
            return (
              <li
                key={module.id}
                className="flex flex-col gap-2 rounded-[12px] border border-ink/8 bg-white/40 p-3 sm:flex-row sm:items-start"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-ink/60 tabular">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-semibold text-ink">{module.title}</p>
                    <StatusPill tone={PLAN_MODULE_STATUS_META[module.status].tone}>
                      {PLAN_MODULE_STATUS_META[module.status].label}
                    </StatusPill>
                  </div>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {module.weeks} week{module.weeks === 1 ? "" : "s"} · {module.focus}
                  </p>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {module.outcomes.slice(0, 2).map((outcome) => (
                      <li key={outcome} className="text-[11.5px] text-ink/60">
                        · {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant={done ? "secondary" : "brand"}
                  size="sm"
                  className="shrink-0"
                  onClick={() => onToggleModule(module.id)}
                >
                  {done ? "Reopen" : "Mark done"}
                </Button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Session modal                                                       */
/* ------------------------------------------------------------------ */

function splitStartsAt(startsAt: string): { date: string; time: string } {
  const [date, time] = startsAt.split("T");
  return { date: date || "", time: time || "09:00" };
}

function SessionModal({
  open,
  onClose,
  studentId,
  session,
  onCreate,
  onUpdate,
}: {
  open: boolean;
  onClose: () => void;
  studentId: string;
  session?: Session;
  onCreate: (input: Omit<Session, "id">) => void;
  onUpdate: (id: string, patch: Partial<Session>) => void;
}) {
  const uid = useId();
  const seed = open ? (session?.id ?? "new") : "closed";
  const initial = session
    ? splitStartsAt(session.startsAt)
    : { date: toISODate(new Date()), time: "09:00" };

  const [state, setState] = useState({
    date: initial.date,
    time: initial.time,
    durationMin: String(session?.durationMin ?? 60),
    topic: session?.topic ?? "",
    skillFocus: (session?.skillFocus ?? "Speaking") as SkillFocus,
    status: (session?.status ?? "scheduled") as SessionStatus,
  });
  const [error, setError] = useState<string | undefined>(undefined);
  const [seedKey, setSeedKey] = useState(seed);

  if (seed !== seedKey) {
    setSeedKey(seed);
    setState({
      date: initial.date,
      time: initial.time,
      durationMin: String(session?.durationMin ?? 60),
      topic: session?.topic ?? "",
      skillFocus: (session?.skillFocus ?? "Speaking") as SkillFocus,
      status: (session?.status ?? "scheduled") as SessionStatus,
    });
    setError(undefined);
  }

  const id = (key: string) => `${uid}-${key}`;

  const submit = () => {
    const topic = state.topic.trim();
    if (!topic) {
      setError("Add a topic so the lesson has a theme.");
      return;
    }
    if (!state.date || !state.time) {
      setError("Pick a date and a time.");
      return;
    }
    const durationMin = Number(state.durationMin);
    if (!Number.isFinite(durationMin) || durationMin < 15) {
      setError("Duration must be at least 15 minutes.");
      return;
    }
    const payload = {
      studentId,
      startsAt: `${state.date}T${state.time}`,
      durationMin,
      topic,
      skillFocus: state.skillFocus,
      status: state.status,
    };
    if (session) onUpdate(session.id, payload);
    else onCreate(payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={session ? "Edit session" : "Add session"}
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={submit}>
            {session ? "Save session" : "Add session"}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField label="Date" htmlFor={id("date")} required>
            <input
              id={id("date")}
              type="date"
              className="field"
              value={state.date}
              data-autofocus
              onChange={(e) => setState((prev) => ({ ...prev, date: e.target.value }))}
            />
          </FormField>
          <FormField label="Time" htmlFor={id("time")} required>
            <input
              id={id("time")}
              type="time"
              className="field"
              value={state.time}
              onChange={(e) => setState((prev) => ({ ...prev, time: e.target.value }))}
            />
          </FormField>
        </div>
        <FormField label="Topic" htmlFor={id("topic")} error={error} required>
          <input
            id={id("topic")}
            className="field"
            value={state.topic}
            placeholder="Job interview role-play"
            onChange={(e) => setState((prev) => ({ ...prev, topic: e.target.value }))}
          />
        </FormField>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <FormField label="Duration (min)" htmlFor={id("duration")}>
            <input
              id={id("duration")}
              type="number"
              min={15}
              step={5}
              inputMode="numeric"
              className="field tabular"
              value={state.durationMin}
              onChange={(e) => setState((prev) => ({ ...prev, durationMin: e.target.value }))}
            />
          </FormField>
          <FormField label="Skill focus" htmlFor={id("skill")}>
            <select
              id={id("skill")}
              className="field"
              value={state.skillFocus}
              onChange={(e) =>
                setState((prev) => ({ ...prev, skillFocus: e.target.value as SkillFocus }))
              }
            >
              {SKILL_FOCUS.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Status" htmlFor={id("status")}>
            <select
              id={id("status")}
              className="field"
              value={state.status}
              onChange={(e) =>
                setState((prev) => ({ ...prev, status: e.target.value as SessionStatus }))
              }
            >
              {SESSION_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {SESSION_STATUS_META[status].label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <button type="submit" className="sr-only">
          Save session
        </button>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Payment modal                                                       */
/* ------------------------------------------------------------------ */

function PaymentModal({
  open,
  onClose,
  studentId,
  payment,
  currency,
  onCreate,
  onUpdate,
}: {
  open: boolean;
  onClose: () => void;
  studentId: string;
  payment?: Payment;
  currency: string;
  onCreate: (input: Omit<Payment, "id">) => void;
  onUpdate: (id: string, patch: Partial<Payment>) => void;
}) {
  const uid = useId();
  const seed = open ? (payment?.id ?? "new") : "closed";
  const [state, setState] = useState({
    date: payment?.date ?? toISODate(new Date()),
    amount: payment ? String(payment.amount) : "",
    method: (payment?.method ?? "Bank transfer") as PaymentMethod,
    hoursPurchased: payment?.hoursPurchased ? String(payment.hoursPurchased) : "",
    note: payment?.note ?? "",
  });
  const [error, setError] = useState<string | undefined>(undefined);
  const [seedKey, setSeedKey] = useState(seed);

  if (seed !== seedKey) {
    setSeedKey(seed);
    setState({
      date: payment?.date ?? toISODate(new Date()),
      amount: payment ? String(payment.amount) : "",
      method: (payment?.method ?? "Bank transfer") as PaymentMethod,
      hoursPurchased: payment?.hoursPurchased ? String(payment.hoursPurchased) : "",
      note: payment?.note ?? "",
    });
    setError(undefined);
  }

  const id = (key: string) => `${uid}-${key}`;

  const submit = () => {
    const amount = Number(state.amount);
    if (!state.amount.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount above zero.");
      return;
    }
    if (!state.date) {
      setError("Pick the payment date.");
      return;
    }
    const hours = Number(state.hoursPurchased);
    const payload = {
      studentId,
      date: state.date,
      amount,
      method: state.method,
      hoursPurchased:
        state.hoursPurchased.trim() && Number.isFinite(hours) && hours > 0 ? hours : undefined,
      note: state.note.trim() || undefined,
    };
    if (payment) onUpdate(payment.id, payload);
    else onCreate(payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={payment ? "Edit payment" : "Log payment"}
      description={`Amounts are shown in ${currency}.`}
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={submit}>
            {payment ? "Save payment" : "Log payment"}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField
            label={`Amount (${currency})`}
            htmlFor={id("amount")}
            error={error}
            required
          >
            <input
              id={id("amount")}
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              className="field tabular"
              value={state.amount}
              data-autofocus
              aria-invalid={error ? true : undefined}
              onChange={(e) => {
                setState((prev) => ({ ...prev, amount: e.target.value }));
                setError(undefined);
              }}
              placeholder="350"
            />
          </FormField>
          <FormField label="Date" htmlFor={id("date")}>
            <input
              id={id("date")}
              type="date"
              className="field"
              value={state.date}
              onChange={(e) => setState((prev) => ({ ...prev, date: e.target.value }))}
            />
          </FormField>
          <FormField label="Method" htmlFor={id("method")}>
            <select
              id={id("method")}
              className="field"
              value={state.method}
              onChange={(e) =>
                setState((prev) => ({ ...prev, method: e.target.value as PaymentMethod }))
              }
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label="Hours purchased"
            htmlFor={id("hours")}
            hint="Feeds the package balance — optional."
          >
            <input
              id={id("hours")}
              type="number"
              min={0}
              step="0.5"
              inputMode="decimal"
              className="field tabular"
              value={state.hoursPurchased}
              onChange={(e) =>
                setState((prev) => ({ ...prev, hoursPurchased: e.target.value }))
              }
              placeholder="10"
            />
          </FormField>
        </div>
        <FormField label="Note" htmlFor={id("note")}>
          <input
            id={id("note")}
            className="field"
            value={state.note}
            onChange={(e) => setState((prev) => ({ ...prev, note: e.target.value }))}
            placeholder="Package of 10 lessons"
          />
        </FormField>
        <button type="submit" className="sr-only">
          Save payment
        </button>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Material modal                                                      */
/* ------------------------------------------------------------------ */

function MaterialModal({
  open,
  onClose,
  studentId,
  material,
  onCreate,
  onUpdate,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  studentId: string;
  material?: Material;
  onCreate: (input: Omit<Material, "id">) => void;
  onUpdate: (id: string, patch: Partial<Material>) => void;
  onDelete: (material: Material) => void;
}) {
  const uid = useId();
  const seed = open ? (material?.id ?? "new") : "closed";
  const [state, setState] = useState({
    title: material?.title ?? "",
    type: (material?.type ?? "Worksheet") as MaterialType,
    dueDate: material?.dueDate ?? toISODate(new Date()),
    status: (material?.status ?? "todo") as MaterialStatus,
    link: material?.link ?? "",
    notes: material?.notes ?? "",
  });
  const [error, setError] = useState<string | undefined>(undefined);
  const [seedKey, setSeedKey] = useState(seed);

  if (seed !== seedKey) {
    setSeedKey(seed);
    setState({
      title: material?.title ?? "",
      type: (material?.type ?? "Worksheet") as MaterialType,
      dueDate: material?.dueDate ?? toISODate(new Date()),
      status: (material?.status ?? "todo") as MaterialStatus,
      link: material?.link ?? "",
      notes: material?.notes ?? "",
    });
    setError(undefined);
  }

  const id = (key: string) => `${uid}-${key}`;

  const submit = () => {
    const title = state.title.trim();
    if (!title) {
      setError("Give the material a title.");
      return;
    }
    const payload = {
      studentId,
      title,
      type: state.type,
      status: state.status,
      dueDate: state.dueDate || toISODate(new Date()),
      link: state.link.trim() || undefined,
      notes: state.notes.trim() || undefined,
    };
    if (material) onUpdate(material.id, payload);
    else onCreate(payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={material ? "Edit material" : "Add material"}
      size="md"
      footer={
        <>
          {material && (
            <Button
              variant="ghost"
              size="sm"
              className="mr-auto text-danger hover:bg-[#ee201c1f]"
              onClick={() => {
                const target = material;
                onClose();
                onDelete(target);
              }}
            >
              Delete
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={submit}>
            {material ? "Save material" : "Add material"}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <FormField label="Title" htmlFor={id("title")} error={error} required>
          <input
            id={id("title")}
            className="field"
            value={state.title}
            data-autofocus
            placeholder="Past simple gap-fill worksheet"
            onChange={(e) => {
              setState((prev) => ({ ...prev, title: e.target.value }));
              setError(undefined);
            }}
          />
        </FormField>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <FormField label="Type" htmlFor={id("type")}>
            <select
              id={id("type")}
              className="field"
              value={state.type}
              onChange={(e) =>
                setState((prev) => ({ ...prev, type: e.target.value as MaterialType }))
              }
            >
              {MATERIAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Due date" htmlFor={id("due")}>
            <input
              id={id("due")}
              type="date"
              className="field"
              value={state.dueDate}
              onChange={(e) => setState((prev) => ({ ...prev, dueDate: e.target.value }))}
            />
          </FormField>
          <FormField label="Status" htmlFor={id("status")}>
            <select
              id={id("status")}
              className="field"
              value={state.status}
              onChange={(e) =>
                setState((prev) => ({ ...prev, status: e.target.value as MaterialStatus }))
              }
            >
              {MATERIAL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {MATERIAL_STATUS_META[status].label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <FormField label="Link" htmlFor={id("link")} hint="Optional URL to the file or deck.">
          <input
            id={id("link")}
            type="url"
            className="field"
            value={state.link}
            onChange={(e) => setState((prev) => ({ ...prev, link: e.target.value }))}
            placeholder="https://…"
          />
        </FormField>
        <FormField label="Notes" htmlFor={id("notes")}>
          <textarea
            id={id("notes")}
            className="field"
            value={state.notes}
            onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Print two copies; include the listening track."
          />
        </FormField>
        <button type="submit" className="sr-only">
          Save material
        </button>
      </form>
    </Modal>
  );
}
