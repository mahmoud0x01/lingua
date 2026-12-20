import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarDays, Check, Pencil, Plus, Search, Trash2 } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  Dropdown,
  EmptyState,
  FormField,
  StatusPill,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { PILL_TONE_HEX, SESSION_STATUS_META, SKILL_COLORS } from "@/lib/labels";
import {
  fmtDuration,
  fmtHours,
  fmtTime,
  isSameDay,
  parseLocalDate,
  startOfWeek,
  toISODate,
} from "@/lib/format";
import { deliveredHours, sortSessionsByStart } from "@/lib/selectors";
import { SKILL_FOCUS } from "@/types";
import type { Session, SessionStatus, SkillFocus, Student } from "@/types";

const DURATIONS = [30, 45, 60, 75, 90, 120];
const STATUSES: SessionStatus[] = ["scheduled", "completed", "cancelled", "no_show"];

type RangeFilter = "all" | "upcoming" | "today" | "week" | "past";

const RANGE_OPTIONS = [
  { value: "all", label: "All dates" },
  { value: "upcoming", label: "Upcoming" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "past", label: "Past" },
];

interface SessionForm {
  studentId: string;
  date: string;
  time: string;
  durationMin: number;
  topic: string;
  skillFocus: SkillFocus;
  status: SessionStatus;
  notes: string;
}

function defaultStatus(date: string, time: string): SessionStatus {
  const at = parseLocalDate(`${date}T${time || "00:00"}`);
  return at.getTime() < Date.now() ? "completed" : "scheduled";
}

function emptyForm(studentId = ""): SessionForm {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const date = toISODate(now);
  const time = "17:00";
  return {
    studentId,
    date,
    time,
    durationMin: 60,
    topic: "",
    skillFocus: "Speaking",
    status: defaultStatus(date, time),
    notes: "",
  };
}

function formFromSession(session: Session): SessionForm {
  const [date, time] = session.startsAt.split("T");
  return {
    studentId: session.studentId,
    date,
    time: time ?? "17:00",
    durationMin: session.durationMin,
    topic: session.topic,
    skillFocus: session.skillFocus,
    status: session.status,
    notes: session.notes ?? "",
  };
}

export function Sessions() {
  const { state, deleteSession } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);

  const removeSession = (session: Session) => {
    toast.promise(
      () => {
        deleteSession(session.id);
        return session;
      },
      { loading: "Deleting session…", success: ["Session deleted", session.topic] },
    );
  };

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [studentFilter, setStudentFilter] = useState<string>(
    () => params.get("studentId") ?? "all",
  );
  const [range, setRange] = useState<RangeFilter>("upcoming");
  const [query, setQuery] = useState("");

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Session | null>(null);
  const [deleting, setDeleting] = useState<Session | null>(null);

  const studentById = useMemo(
    () => new Map(state.students.map((s) => [s.id, s])),
    [state.students],
  );

  const paramsStudentId = params.get("studentId");
  const wantsNew = params.get("new") === "1";

  useEffect(() => {
    if (paramsStudentId) setStudentFilter(paramsStudentId);
  }, [paramsStudentId]);

  useEffect(() => {
    if (wantsNew) setCreating(true);
  }, [wantsNew]);

  const closeCreate = () => {
    setCreating(false);
    if (wantsNew) {
      const next = new URLSearchParams(params);
      next.delete("new");
      setParams(next, { replace: true });
    }
  };

  const stats = useMemo(() => {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const inMonth = (s: Session) => {
      const at = parseLocalDate(s.startsAt);
      return at >= monthStart && at < monthEnd;
    };
    return {
      upcoming: state.sessions.filter(
        (s) => s.status === "scheduled" && parseLocalDate(s.startsAt).getTime() >= now.getTime(),
      ).length,
      completedMonth: state.sessions.filter((s) => s.status === "completed" && inMonth(s)).length,
      hoursMonth: deliveredHours(state.sessions, { from: monthStart, to: monthEnd }),
      missedMonth: state.sessions.filter(
        (s) => (s.status === "cancelled" || s.status === "no_show") && inMonth(s),
      ).length,
    };
  }, [state.sessions, now]);

  const filtered = useMemo(() => {
    const weekStart = startOfWeek(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const needle = query.trim().toLowerCase();

    const rows = state.sessions.filter((session) => {
      const at = parseLocalDate(session.startsAt);
      if (statusFilter !== "all" && session.status !== statusFilter) return false;
      if (studentFilter !== "all" && session.studentId !== studentFilter) return false;

      if (range === "upcoming" && at.getTime() < now.getTime()) return false;
      if (range === "today" && !isSameDay(at, now)) return false;
      if (range === "week" && (at < weekStart || at >= weekEnd)) return false;
      if (range === "past" && at.getTime() >= now.getTime()) return false;

      if (needle) {
        const student = studentById.get(session.studentId);
        const haystack = `${session.topic} ${student?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    const sorted = sortSessionsByStart(rows);
    // "All" reads as a ledger: newest day first. Everything else reads forward.
    return range === "all" ? sorted.reverse() : sorted;
  }, [state.sessions, statusFilter, studentFilter, range, query, studentById, now]);

  const groups = useMemo(() => {
    const out: { iso: string; date: Date; rows: Session[]; minutes: number }[] = [];
    for (const session of filtered) {
      const date = parseLocalDate(session.startsAt);
      const iso = toISODate(date);
      const last = out[out.length - 1];
      if (last && last.iso === iso) {
        last.rows.push(session);
        last.minutes += session.durationMin;
      } else {
        out.push({ iso, date, rows: [session], minutes: session.durationMin });
      }
    }
    return out;
  }, [filtered]);

  const studentOptions = [
    { value: "all", label: "All students" },
    ...state.students.map((s) => ({ value: s.id, label: s.name })),
  ];
  const statusOptions = [
    { value: "all", label: "All statuses" },
    ...STATUSES.map((s) => ({ value: s, label: SESSION_STATUS_META[s].label })),
  ];

  const hasFilters =
    statusFilter !== "all" || studentFilter !== "all" || query.trim() !== "" || range !== "upcoming";

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="card-title leading-tight">Sessions</h2>
            <p className="mt-1.5 text-sm text-muted">
              The week ahead, what was taught and what still needs notes.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" size="md" onClick={() => setRange("today")}>
              Today
            </Button>
            <Button variant="brand" size="md" onClick={() => setCreating(true)}>
              <Plus className="size-4" strokeWidth={2.4} aria-hidden="true" />
              Log a session
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Session numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile
            label="Upcoming"
            value={String(stats.upcoming)}
            hint="Scheduled from now on"
            accent={PILL_TONE_HEX.info}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile
            label="Completed this month"
            value={String(stats.completedMonth)}
            hint={`Since ${now.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
            accent={PILL_TONE_HEX.ok}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile
            label="Hours this month"
            value={fmtHours(stats.hoursMonth)}
            hint="Delivered teaching hours"
            accent={PILL_TONE_HEX.brand}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="No-shows & cancelled"
            value={String(stats.missedMonth)}
            hint="This month, both reasons"
            accent={PILL_TONE_HEX.danger}
          />
        </AnimatedContent>
      </section>

      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.08}>
        <Card className="p-[18px]">
          <div className="flex flex-wrap items-center gap-2">
            <Dropdown
              value={range}
              options={RANGE_OPTIONS}
              onChange={(v) => setRange(v as RangeFilter)}
              ariaLabel="Filter by date range"
              menuWidth={168}
              align="left"
            />
            <Dropdown
              value={statusFilter}
              options={statusOptions}
              onChange={setStatusFilter}
              ariaLabel="Filter by status"
              menuWidth={180}
              align="left"
            />
            <Dropdown
              value={studentFilter}
              options={studentOptions}
              onChange={setStudentFilter}
              ariaLabel="Filter by student"
              menuWidth={220}
              align="left"
            />
            <label className="relative flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[17px] bg-white px-3.5 shadow-pill sm:max-w-[280px]">
              <Search className="size-3.5 shrink-0 text-ink/40" aria-hidden="true" />
              <span className="sr-only">Search sessions by topic or student</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Topic or student…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/40"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-1">
            {groups.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="size-5" aria-hidden="true" />}
                title="No sessions match this view"
                description={
                  range === "today"
                    ? "Nothing on the calendar today. Try another range or log a session."
                    : hasFilters
                      ? "Clear a filter or widen the date range to see more sessions."
                      : "Log your first session to start tracking taught time and notes."
                }
                action={
                  hasFilters ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setRange("all");
                        setStatusFilter("all");
                        setStudentFilter("all");
                        setQuery("");
                      }}
                    >
                      Clear filters
                    </Button>
                  ) : (
                    <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
                      Log a session
                    </Button>
                  )
                }
                className="mt-2"
              />
            ) : (
              groups.map((group) => (
                <section key={group.iso} className="flex flex-col" aria-label={dayHeading(group.date, now)}>
                  <div className="sticky top-0 z-[2] -mx-1 flex items-center justify-between gap-3 rounded-[10px] bg-[#f3e9e2]/95 px-2 py-2 backdrop-blur-[2px]">
                    <p className="text-[12.5px] font-semibold text-ink">{dayHeading(group.date, now)}</p>
                    <p className="text-[11px] text-muted tabular">
                      {group.rows.length} session{group.rows.length === 1 ? "" : "s"} ·{" "}
                      {fmtHours(group.minutes / 60)}
                    </p>
                  </div>
                  <ul className="flex flex-col">
                    {group.rows.map((session) => {
                      const student = studentById.get(session.studentId);
                      const done = session.status === "completed";
                      const dim = done || session.status === "cancelled";
                      return (
                        <li
                          key={session.id}
                          className="group flex items-start gap-2.5 rounded-[10px] px-2 py-2.5 transition-colors hover:bg-white/50 sm:items-center"
                        >
                          <span className="w-[52px] shrink-0 pt-0.5 text-[13px] font-medium text-ink/85 tabular sm:pt-0">
                            {fmtTime(session.startsAt)}
                          </span>
                          <Avatar
                            name={student?.name ?? "Student"}
                            color={student?.color}
                            size={32}
                            className="mt-0.5 sm:mt-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={
                                dim
                                  ? "truncate text-[13.5px] font-semibold text-ink/65"
                                  : "truncate text-[13.5px] font-semibold text-ink"
                              }
                            >
                              {student?.name ?? "Unknown student"}
                            </p>
                            <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                              <span
                                className={
                                  dim
                                    ? "truncate text-[12.5px] text-muted/80"
                                    : "truncate text-[12.5px] text-muted"
                                }
                              >
                                {session.topic}
                              </span>
                              <SkillTag skill={session.skillFocus} muted={dim} />
                              <span className="text-[11.5px] text-ink/50 tabular">
                                {fmtDuration(session.durationMin)}
                              </span>
                              <StatusPill
                                tone={SESSION_STATUS_META[session.status].tone}
                                className="h-[22px] px-2"
                              >
                                {SESSION_STATUS_META[session.status].label}
                              </StatusPill>
                            </div>
                          </div>
                          <SessionActions
                            session={session}
                            student={student}
                            onEdit={() => setEditing(session)}
                            onDelete={() => setDeleting(session)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>
        </Card>
      </AnimatedContent>

      <SessionModal
        open={creating}
        editing={null}
        studentId={studentFilter !== "all" ? studentFilter : paramsStudentId ?? ""}
        onClose={closeCreate}
      />
      <SessionModal
        open={editing !== null}
        editing={editing}
        studentId={editing?.studentId ?? ""}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this session?"
        description={
          deleting
            ? `${deleting.topic} on ${deleting.startsAt.split("T")[0]} will be removed from the calendar and the hours totals.`
            : ""
        }
        onConfirm={() => {
          if (deleting) removeSession(deleting);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SessionActions({
  session,
  student,
  onEdit,
  onDelete,
}: {
  session: Session;
  student: Student | undefined;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { toggleSessionDone } = useStore();
  const toast = useToast();
  const done = session.status === "completed";

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => {
          toggleSessionDone(session.id);
          toast.notify(
            done ? "Session reopened" : "Session completed",
            `${student?.name ?? "Session"} · ${session.topic}`,
          );
        }}
        aria-label={done ? "Reopen this session" : "Mark this session complete"}
        aria-pressed={done}
        title={done ? "Reopen" : "Mark done"}
        className="grid size-8 place-items-center rounded-full bg-white/70 text-ink/70 transition hover:bg-white hover:text-ok active:scale-95"
      >
        {done ? (
          <span className="grid size-[18px] place-items-center rounded-full bg-ok text-white">
            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
          </span>
        ) : (
          <span className="size-[17px] rounded-full border-[1.5px] border-ink/40" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${session.topic}`}
        title="Edit"
        className="grid size-8 place-items-center rounded-full bg-white/70 text-ink/60 transition hover:bg-white hover:text-ink active:scale-95"
      >
        <Pencil className="size-[14px]" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${session.topic}`}
        title="Delete"
        className="grid size-8 place-items-center rounded-full bg-white/70 text-ink/60 transition hover:bg-white hover:text-danger active:scale-95"
      >
        <Trash2 className="size-[14px]" aria-hidden="true" />
      </button>
    </div>
  );
}

function dayHeading(date: Date, now: Date): string {
  const today = toISODate(now);
  const iso = toISODate(date);
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (iso === today) return `Today · ${weekday} ${date.getDate()}`;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (iso === toISODate(tomorrow)) return `Tomorrow · ${weekday} ${date.getDate()}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (iso === toISODate(yesterday)) return `Yesterday · ${weekday} ${date.getDate()}`;
  return `${weekday} ${day}`;
}

function SkillTag({ skill, muted }: { skill: SkillFocus; muted?: boolean }) {
  const color = SKILL_COLORS[skill] ?? "#797979";
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-[20px] px-2 py-[3px] text-[12px] leading-none font-semibold"
      style={{
        backgroundColor: `${color}${muted ? "18" : "2e"}`,
        color: muted ? "#8a8a8a" : color,
      }}
    >
      {skill}
    </span>
  );
}

function StatTile({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <Card className="flex h-full flex-col gap-2 p-[18px]">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
        <p className="truncate text-[13px] text-ink/70">{label}</p>
      </div>
      <p className="text-[26px] leading-none font-bold tracking-[-0.01em] text-ink tabular">{value}</p>
      <p className="text-[11px] leading-tight text-muted">{hint}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit modal                                                 */
/* ------------------------------------------------------------------ */

function SessionModal({
  open,
  editing,
  studentId,
  onClose,
}: {
  open: boolean;
  editing: Session | null;
  studentId: string;
  onClose: () => void;
}) {
  const { state, addSession, updateSession } = useStore();
  const toast = useToast();
  const [form, setForm] = useState<SessionForm>(() => emptyForm(studentId));
  const [statusTouched, setStatusTouched] = useState(false);
  const [errors, setErrors] = useState<{ student?: string; topic?: string }>({});

  useEffect(() => {
    if (!open) return;
    setForm(editing ? formFromSession(editing) : emptyForm(studentId));
    setStatusTouched(editing !== null);
    setErrors({});
  }, [open, editing, studentId]);

  const patch = (next: Partial<SessionForm>) => {
    setForm((prev) => {
      const merged = { ...prev, ...next };
      if ((next.date || next.time) && !statusTouched) {
        merged.status = defaultStatus(merged.date, merged.time);
      }
      return merged;
    });
  };

  const save = () => {
    const nextErrors: { student?: string; topic?: string } = {};
    if (!form.studentId) nextErrors.student = "Choose the student for this lesson.";
    if (!form.topic.trim()) nextErrors.topic = "Add a short topic so the row reads clearly.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const values = {
      studentId: form.studentId,
      startsAt: `${form.date}T${form.time}`,
      durationMin: form.durationMin,
      topic: form.topic.trim(),
      skillFocus: form.skillFocus,
      status: form.status,
      notes: form.notes.trim() || undefined,
    };

    toast.promise(
      () => {
        if (editing) updateSession(editing.id, values);
        else addSession(values);
        return values.topic;
      },
      {
        loading: editing ? "Saving changes…" : "Logging session…",
        success: [
          editing ? "Session updated" : "Session logged",
          `${values.topic} · ${form.date} ${form.time}`,
        ],
      },
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit session" : "Log a session"}
      description={
        editing
          ? "Adjust the time, topic or status and the calendar updates immediately."
          : "Book a lesson now — past times default to completed so hours land in this month."
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={save}>
            {editing ? "Save changes" : "Log session"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Student" htmlFor="session-student" required error={errors.student} className="sm:col-span-2">
          <select
            id="session-student"
            className="field"
            value={form.studentId}
            aria-invalid={Boolean(errors.student)}
            onChange={(e) => patch({ studentId: e.target.value })}
          >
            <option value="">Pick a student…</option>
            {state.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.currentLevel}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Date" htmlFor="session-date" required>
          <input
            id="session-date"
            type="date"
            className="field"
            value={form.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </FormField>
        <FormField label="Time" htmlFor="session-time" required>
          <input
            id="session-time"
            type="time"
            className="field"
            value={form.time}
            onChange={(e) => patch({ time: e.target.value })}
          />
        </FormField>

        <FormField label="Duration" htmlFor="session-duration">
          <select
            id="session-duration"
            className="field"
            value={String(form.durationMin)}
            onChange={(e) => patch({ durationMin: Number(e.target.value) })}
          >
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {fmtDuration(d)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Skill focus" htmlFor="session-skill">
          <select
            id="session-skill"
            className="field"
            value={form.skillFocus}
            onChange={(e) => patch({ skillFocus: e.target.value as SkillFocus })}
          >
            {SKILL_FOCUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Topic" htmlFor="session-topic" required error={errors.topic} className="sm:col-span-2">
          <input
            id="session-topic"
            className="field"
            value={form.topic}
            placeholder="Present perfect stories"
            aria-invalid={Boolean(errors.topic)}
            onChange={(e) => patch({ topic: e.target.value })}
          />
        </FormField>

        <FormField
          label="Status"
          htmlFor="session-status"
          hint={statusTouched ? undefined : "Set automatically from the start time."}
          className="sm:col-span-2"
        >
          <select
            id="session-status"
            className="field"
            value={form.status}
            onChange={(e) => {
              setStatusTouched(true);
              patch({ status: e.target.value as SessionStatus });
            }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {SESSION_STATUS_META[s].label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Notes" htmlFor="session-notes" className="sm:col-span-2">
          <textarea
            id="session-notes"
            className="field"
            rows={3}
            value={form.notes}
            placeholder="What to bring, what to revise next…"
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </FormField>
      </div>
    </Modal>
  );
}
