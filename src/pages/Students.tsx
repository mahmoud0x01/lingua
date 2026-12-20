import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CheckCircle2, Pencil, Plus, Search, Trash2, Users, AlertTriangle, Sparkles } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  Dropdown,
  EmptyState,
  IconButton,
  LinearBar,
  ProgressRing,
  StatusPill,
} from "@/components/ui/primitives";
import { StudentFormModal } from "@/pages/students/StudentFormModal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import {
  CEFR_META,
  PILL_TONE_HEX,
  STUDENT_STATUS_META,
  type PillTone,
} from "@/lib/labels";
import {
  fmtDaySmart,
  fmtHours,
  fmtTime,
  firstName,
} from "@/lib/format";
import {
  deliveredHours,
  studentBalanceHours,
  studentPaid,
} from "@/lib/selectors";
import { CEFR_LEVELS, PROGRAMMES, STUDENT_STATUSES } from "@/types";
import type { CEFRLevel, Session, Student, StudentStatus } from "@/types";

type SortKey = "name" | "progress" | "next";

function nextSessionMap(sessions: Session[], now: Date): Map<string, Session> {
  const map = new Map<string, Session>();
  for (const session of sessions) {
    if (session.status !== "scheduled") continue;
    if (new Date(session.startsAt.replace("T", " ")).getTime() < now.getTime()) continue;
    const previous = map.get(session.studentId);
    if (!previous || session.startsAt < previous.startsAt) map.set(session.studentId, session);
  }
  return map;
}

export function Students() {
  const { state, deleteStudent } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<"all" | CEFRLevel>("all");
  const [status, setStatus] = useState<"all" | StudentStatus>("all");
  const [programme, setProgramme] = useState<"all" | string>("all");
  const [sort, setSort] = useState<SortKey>("next");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Student | undefined>(undefined);

  const createOpen = formOpen || params.get("new") === "1";

  const openCreate = () => {
    setEditing(undefined);
    setFormOpen(true);
  };
  const openEdit = (student: Student) => {
    setEditing(student);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(undefined);
    if (params.get("new") === "1") {
      const next = new URLSearchParams(params);
      next.delete("new");
      setParams(next, { replace: true });
    }
  };

  const nextByStudent = useMemo(() => nextSessionMap(state.sessions, now), [state.sessions, now]);

  const stats = useMemo(() => {
    const active = state.students.filter((s) => s.status !== "completed");
    const onTrack = state.students.filter((s) => s.status === "on_track").length;
    const attention = state.students.filter(
      (s) => s.status === "behind" || s.status === "at_risk",
    ).length;
    const avg =
      state.students.length === 0
        ? 0
        : Math.round(
            state.students.reduce((sum, s) => sum + s.progress, 0) / state.students.length,
          );
    return { active: active.length, onTrack, attention, avg };
  }, [state.students]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = state.students.filter((s) => {
      if (level !== "all" && s.currentLevel !== level) return false;
      if (status !== "all" && s.status !== status) return false;
      if (programme !== "all" && s.programme !== programme) return false;
      if (!needle) return true;
      return (
        s.name.toLowerCase().includes(needle) ||
        s.email.toLowerCase().includes(needle) ||
        s.programme.toLowerCase().includes(needle)
      );
    });
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "progress") return b.progress - a.progress;
      const sa = nextByStudent.get(a.id)?.startsAt ?? "9999";
      const sb = nextByStudent.get(b.id)?.startsAt ?? "9999";
      return sa.localeCompare(sb) || a.name.localeCompare(b.name);
    });
    return sorted;
  }, [state.students, query, level, status, programme, sort, nextByStudent]);

  const balanceById = useMemo(() => {
    const map = new Map<string, number>();
    for (const student of state.students) map.set(student.id, studentBalanceHours(state, student.id));
    return map;
  }, [state]);

  const levelOptions = [
    { value: "all", label: "All levels" },
    ...CEFR_LEVELS.map((l) => ({ value: l, label: `${l} · ${CEFR_META[l].name}` })),
  ];
  const statusOptions = [
    { value: "all", label: "All statuses" },
    ...STUDENT_STATUSES.map((s) => ({ value: s, label: STUDENT_STATUS_META[s].label })),
  ];
  const programmeOptions = [
    { value: "all", label: "All programmes" },
    ...PROGRAMMES.map((p) => ({ value: p, label: p })),
  ];
  const sortOptions = [
    { value: "next", label: "Sort: Next session" },
    { value: "name", label: "Sort: Name" },
    { value: "progress", label: "Sort: Progress" },
  ];

  const filtersActive =
    query.trim() !== "" || level !== "all" || status !== "all" || programme !== "all";

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[62ch]">
            <h2 className="card-title">Students</h2>
            <p className="mt-1.5 text-sm text-muted">
              Every learner, their level path and what they owe you next.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/plans?new=1"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold tracking-[0.005em] text-ink shadow-pill transition hover:bg-[#fffdfb]"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Generate plan
            </Link>
            <Button variant="brand" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Add student
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Student numbers" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile
          icon={<Users className="size-4" aria-hidden="true" />}
          tint="#e89271"
          label="Active students"
          value={
            <span className="tabular">
              {stats.active}
              <span className="ml-1 text-[13px] font-medium text-ink/45">
                /{state.students.length}
              </span>
            </span>
          }
          caption={`${state.students.length} total · ${Math.max(0, state.students.length - stats.active)} finished`}
        />
        <StatTile
          icon={<CheckCircle2 className="size-4" aria-hidden="true" />}
          tint="#9fd3a8"
          label="On track"
          value={<span className="tabular text-ok">{stats.onTrack}</span>}
          caption="Green path, no intervention"
        />
        <StatTile
          icon={<AlertTriangle className="size-4" aria-hidden="true" />}
          tint="#f0c274"
          label="Need attention"
          value={<span className="tabular text-[#dfa510]">{stats.attention}</span>}
          caption="Delayed or at risk"
        />
        <StatTile
          icon={<ArrowUpRight className="size-4" aria-hidden="true" />}
          tint="#70a1e5"
          label="Avg plan progress"
          value={<span className="tabular">{stats.avg}%</span>}
          caption="Across every student"
        >
          <LinearBar
            value={stats.avg}
            color="#e65f2b"
            height={5}
            label="Average plan progress"
            className="mt-2"
          />
        </StatTile>
      </section>

      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.05}>
        <Card className="flex flex-col gap-3 p-[18px]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-[340px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/40"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email or programme"
                aria-label="Search students"
                className="field h-11 pl-10"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Dropdown value={level} options={levelOptions} onChange={(v) => setLevel(v as typeof level)} ariaLabel="Filter by level" menuWidth={200} />
              <Dropdown value={status} options={statusOptions} onChange={(v) => setStatus(v as typeof status)} ariaLabel="Filter by status" menuWidth={180} />
              <Dropdown value={programme} options={programmeOptions} onChange={setProgramme} ariaLabel="Filter by programme" menuWidth={210} />
              <Dropdown value={sort} options={sortOptions} onChange={(v) => setSort(v as SortKey)} ariaLabel="Sort students" menuWidth={190} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-[12px] text-muted">
            <span className="tabular">
              Showing {rows.length} of {state.students.length} student
              {state.students.length === 1 ? "" : "s"}
              {filtersActive ? " · filtered" : ""}
            </span>
            {filtersActive && (
              <button
                type="button"
                className="font-semibold text-ink/60 transition hover:text-brand"
                onClick={() => {
                  setQuery("");
                  setLevel("all");
                  setStatus("all");
                  setProgramme("all");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        </Card>
      </AnimatedContent>

      {rows.length === 0 ? (
        <AnimatedContent trigger="mount" distance={18} duration={0.5}>
          {state.students.length === 0 ? (
            <EmptyState
              icon={<Users className="size-5" aria-hidden="true" />}
              title="No students yet"
              description="Add your first learner to start logging sessions, payments and a study plan."
              action={
                <Button variant="brand" size="sm" onClick={openCreate}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add student
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Search className="size-5" aria-hidden="true" />}
              title="No students match these filters"
              description="Try a different level, status or programme — or add the learner now."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setLevel("all");
                      setStatus("all");
                      setProgramme("all");
                    }}
                  >
                    Clear filters
                  </Button>
                  <Button variant="brand" size="sm" onClick={openCreate}>
                    <Plus className="size-4" aria-hidden="true" />
                    Add student
                  </Button>
                </div>
              }
            />
          )}
        </AnimatedContent>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((student, index) => (
            <AnimatedContent
              key={student.id}
              trigger="mount"
              distance={18}
              duration={0.5}
              delay={Math.min(index, 8) * 0.03}
              className="min-w-0"
            >
              <StudentCard
                student={student}
                nextSession={nextByStudent.get(student.id)}
                balance={balanceById.get(student.id) ?? 0}
                now={now}
                paid={studentPaid(state.payments, student.id)}
                delivered={deliveredHours(state.sessions, { studentId: student.id })}
                onEdit={() => openEdit(student)}
                onDelete={() => setPendingDelete(student)}
              />
            </AnimatedContent>
          ))}
        </div>
      )}

      <StudentFormModal open={createOpen} onClose={closeForm} student={editing} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this student?"
        description={
          pendingDelete
            ? `Deleting ${pendingDelete.name} also removes their sessions, payments, materials and study plan. This can't be undone.`
            : ""
        }
        confirmLabel="Delete student"
        onClose={() => setPendingDelete(undefined)}
        onConfirm={() => {
          if (!pendingDelete) return;
          const name = pendingDelete.name;
          deleteStudent(pendingDelete.id);
          toast.notify("Student deleted", `${name} and their records were removed`);
          setPendingDelete(undefined);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile                                                           */
/* ------------------------------------------------------------------ */

function StatTile({
  icon,
  tint,
  label,
  value,
  caption,
  children,
}: {
  icon: ReactNode;
  tint: string;
  label: string;
  value: ReactNode;
  caption: string;
  children?: ReactNode;
}) {
  return (
    <Card className="flex min-h-[116px] flex-col p-[18px] transition-transform duration-200 hover:-translate-y-[1px]">
      <div className="flex items-center gap-2">
        <span
          className="grid size-7 shrink-0 place-items-center rounded-[12px] text-[#221820]"
          style={{ backgroundColor: tint }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <p className="truncate text-[12.5px] leading-none text-ink/70">{label}</p>
      </div>
      <p className="mt-2.5 text-[22px] leading-none font-semibold tracking-[-0.01em] text-ink">
        {value}
      </p>
      {children}
      <p className="mt-auto truncate pt-2 text-[11px] text-muted">{caption}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Student card                                                        */
/* ------------------------------------------------------------------ */

function balanceTone(balance: number): PillTone {
  if (balance <= 0) return "danger";
  if (balance <= 2) return "warn";
  return "ok";
}

function StudentCard({
  student,
  nextSession,
  balance,
  paid,
  delivered,
  now,
  onEdit,
  onDelete,
}: {
  student: Student;
  nextSession?: Session;
  balance: number;
  paid: number;
  delivered: number;
  now: Date;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const statusMeta = STUDENT_STATUS_META[student.status];
  const tone = balanceTone(balance);
  const cefr = CEFR_META[student.currentLevel];

  return (
    <Card className="group flex h-full flex-col gap-3 p-[18px] transition-transform duration-200 hover:-translate-y-[2px]">
      <div className="flex items-start gap-3">
        <span
          className="grid size-[42px] shrink-0 place-items-center rounded-full text-[14px] font-bold text-[#221820]"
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
        <div className="min-w-0 flex-1">
          <Link
            to={`/students/${student.id}`}
            className="block truncate text-[15px] font-semibold text-ink outline-offset-4 hover:text-brand"
          >
            {student.name}
          </Link>
          <p className="mt-0.5 truncate text-[12.5px] text-muted">
            {student.programme} · {student.currentLevel} {cefr.name}
          </p>
        </div>
        <StatusPill tone={statusMeta.tone}>{statusMeta.label}</StatusPill>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex h-[26px] items-center rounded-[13px] bg-white px-2.5 text-[11.5px] font-semibold text-ink tabular">
          {student.startLevel} → {student.targetLevel}
        </span>
        <span
          className="inline-flex h-[26px] items-center rounded-[13px] px-2.5 text-[11.5px] font-semibold tabular"
          style={{
            backgroundColor: `${PILL_TONE_HEX[tone]}1f`,
            color: PILL_TONE_HEX[tone],
          }}
        >
          {balance > 0 ? `${fmtHours(balance)} left` : `${fmtHours(Math.abs(balance))} due`}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ProgressRing
          value={student.progress}
          color={PILL_TONE_HEX[statusMeta.tone]}
          size={44}
          stroke={3.6}
          label={`${student.name} plan progress ${student.progress}%`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-ink/75">Plan progress</p>
          <p className="mt-0.5 truncate text-[11.5px] text-muted tabular">
            {fmtHours(delivered)} taught · ${paid.toLocaleString("en-US")} paid
          </p>
        </div>
      </div>

      <div className="rounded-[10px] bg-white/45 px-2.5 py-2">
        <p className="text-[10.5px] font-semibold tracking-[0.08em] text-muted uppercase">
          Next session
        </p>
        <p className="mt-0.5 truncate text-[12.5px] text-ink">
          {nextSession ? (
            <>
              {fmtDaySmart(nextSession.startsAt, now)} · {fmtTime(nextSession.startsAt)}
              <span className="text-muted"> — {nextSession.topic}</span>
            </>
          ) : student.status === "completed" ? (
            <span className="text-muted">Plan finished</span>
          ) : (
            <span className="text-muted">Not booked yet</span>
          )}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <Link
          to={`/students/${student.id}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink/70 transition hover:text-brand"
        >
          Open
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
        <div className="flex items-center gap-1">
          <IconButton label={`Edit ${student.name}`} onClick={onEdit} className="size-8">
            <Pencil className="size-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label={`Delete ${firstName(student.name)}`}
            onClick={onDelete}
            className="size-8 text-danger hover:bg-[#ee201c1f]"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </Card>
  );
}
