import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { GraduationCap, MousePointerClick, Pencil, PlayCircle, Plus, Trash2, UserRound } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormField,
  StatusPill,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { CEFR_META, TRIAL_STATUS_META } from "@/lib/labels";
import { lessonFor } from "@/lib/curriculum";
import { clamp, fmtDaySmart, fmtTime, toISODate } from "@/lib/format";
import { trialSummary } from "@/lib/selectors";
import { CEFR_LEVELS } from "@/types";
import type { CEFRLevel, Trial, TrialInput, TrialStatus } from "@/types";

const STATUSES: TrialStatus[] = ["scheduled", "completed", "converted", "lost"];

const PIPELINE: { status: TrialStatus; columns: string; caption: string; accent: string }[] = [
  { status: "scheduled", columns: "Scheduled", caption: "Booked, not taught yet", accent: "#2b5ce6" },
  { status: "completed", columns: "Follow up", caption: "Taught — send the next step", accent: "#dfa510" },
  { status: "converted", columns: "Converted", caption: "Now a paying student", accent: "#1a932e" },
  { status: "lost", columns: "Lost", caption: "Not this time", accent: "#ee201c" },
];

const SOURCES = ["Instagram", "Referral", "Website", "Google", "Walk-in", "Other"];

interface TrialForm {
  name: string;
  email: string;
  date: string;
  time: string;
  level: CEFRLevel | "";
  source: string;
  notes: string;
  status: TrialStatus;
}

function emptyForm(): TrialForm {
  return {
    name: "",
    email: "",
    date: toISODate(new Date()),
    time: "18:00",
    level: "",
    source: "Instagram",
    notes: "",
    status: "scheduled",
  };
}

export function Trials() {
  const { state, updateTrial, deleteTrial, convertTrial } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Trial | null>(null);
  const [deleting, setDeleting] = useState<Trial | null>(null);
  // A click is only refused while its own conversion is still in flight, so the
  // button cannot create two students from two clicks in the same frame.
  const convertingRef = useRef<Set<string>>(new Set());

  const wantsNew = params.get("new") === "1";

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

  const summary = useMemo(() => trialSummary(state.trials), [state.trials]);
  const studentById = useMemo(
    () => new Map(state.students.map((s) => [s.id, s])),
    [state.students],
  );

  const columns = useMemo(
    () =>
      PIPELINE.map((meta) => ({
        ...meta,
        trials: state.trials
          .filter((t) => t.status === meta.status)
          .sort((a, b) => (meta.status === "scheduled" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))),
      })),
    [state.trials],
  );

  const changeStatus = (trial: Trial, status: TrialStatus, message: string) => {
    toast.promise(
      () => {
        updateTrial(trial.id, { status });
        return status;
      },
      { loading: "Updating trial…", success: [message, trial.name] },
    );
  };

  const convert = (trial: Trial) => {
    if (convertingRef.current.has(trial.id)) return; // second click in the same frame
    convertingRef.current.add(trial.id);
    try {
      const result = convertTrial(trial.id);
      if (!result.ok) {
        if (result.reason === "converted") {
          toast.notify("Already converted", `${trial.name} is a student already.`);
        } else if (result.reason === "no-level") {
          toast.notify(
            "No level assigned",
            `Set ${trial.name}'s CEFR level before converting the trial.`,
          );
        } else {
          toast.notify("Trial not found", "That trial is no longer in the pipeline.");
        }
        return;
      }
      const student = result.student;
      toast.promise(
        () => student,
        {
          loading: "Creating the student record…",
          success: ["Trial converted 🎉", `${student.name} is now on the student list`],
        },
      );
    } finally {
      convertingRef.current.delete(trial.id);
    }
  };

  const removeTrial = (trial: Trial) => {
    toast.promise(
      () => {
        deleteTrial(trial.id);
        return trial;
      },
      { loading: "Deleting trial…", success: ["Trial deleted", trial.name] },
    );
  };

  const funnel = [
    { label: "Scheduled", value: summary.scheduled, color: "#2b5ce6" },
    { label: "Delivered", value: summary.delivered, color: "#e65f2b" },
    { label: "Converted", value: summary.converted, color: "#1a932e" },
  ];
  const funnelMax = Math.max(1, ...funnel.map((f) => f.value));

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="card-title leading-tight">Trials</h2>
            <p className="mt-1.5 text-sm text-muted">
              Trial lessons are the top of the funnel — track the follow-up, not just the booking.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="brand" size="md" onClick={() => setCreating(true)}>
              <Plus className="size-4" strokeWidth={2.4} aria-hidden="true" />
              Add trial
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Trial numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile label="Trials total" value={String(summary.total)} hint="Every lead ever logged" />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile label="Scheduled" value={String(summary.scheduled)} hint="Booked, not taught yet" />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile
            label="Conversion rate"
            value={`${summary.conversionRate}%`}
            hint={`${summary.converted} of ${summary.delivered} delivered`}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="Awaiting follow-up"
            value={String(summary.followUp)}
            hint="Taught — next step owed"
          />
        </AnimatedContent>
      </section>

      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.05}>
        <Card className="p-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="section-title">Funnel</h3>
            <p className="text-[11.5px] text-muted tabular">
              {summary.scheduled} booked → {summary.delivered} delivered → {summary.converted} converted
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            {funnel.map((step) => (
              <div key={step.label} className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-ink/70">{step.label}</span>
                  <span className="text-[12px] font-bold text-ink tabular">{step.value}</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${clamp((step.value / funnelMax) * 100, step.value > 0 ? 6 : 0, 100)}%`,
                      backgroundColor: step.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </AnimatedContent>

      {summary.total === 0 ? (
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.03}>
          <EmptyState
            icon={<GraduationCap className="size-5" aria-hidden="true" />}
            title="No trials booked"
            description="A trial is how a prospective student tries a lesson before enrolling — log one and the pipeline fills up."
            action={
              <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden="true" />
                Add trial
              </Button>
            }
          />
        </AnimatedContent>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          {columns.map((column, index) => (
            <AnimatedContent
              key={column.status}
              trigger="mount"
              distance={18}
              duration={0.5}
              delay={0.03 * index}
            >
              <Card className="flex h-full flex-col p-[14px]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: column.accent }}
                        aria-hidden="true"
                      />
                      {column.columns}
                      <span className="rounded-[10px] bg-white px-1.5 py-0.5 text-[10.5px] font-bold text-ink/70 tabular">
                        {column.trials.length}
                      </span>
                    </h3>
                    <p className="mt-0.5 text-[11px] text-muted">{column.caption}</p>
                  </div>
                </div>

                {column.trials.length === 0 ? (
                  <p className="mt-3 rounded-[12px] border border-dashed border-ink/12 px-3 py-6 text-center text-[11.5px] text-muted">
                    Nothing here yet.
                  </p>
                ) : (
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {column.trials.map((trial) => (
                      <TrialCard
                        key={trial.id}
                        trial={trial}
                        now={now}
                        studentName={trial.convertedStudentId ? studentById.get(trial.convertedStudentId)?.name : undefined}
                        onEdit={() => setEditing(trial)}
                        onDelete={() => setDeleting(trial)}
                        onMarkDelivered={() => changeStatus(trial, "completed", "Marked as delivered")}
                        onLost={() => changeStatus(trial, "lost", "Marked as lost")}
                        onConvert={() => convert(trial)}
                        onReopen={() => changeStatus(trial, "completed", "Trial reopened")}
                      />
                    ))}
                  </ul>
                )}
              </Card>
            </AnimatedContent>
          ))}
        </div>
      )}

      <TrialModal open={creating} editing={null} onClose={closeCreate} />
      <TrialModal open={editing !== null} editing={editing} onClose={() => setEditing(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this trial?"
        description={
          deleting
            ? `${deleting.name}'s trial on ${deleting.date} will be removed from the funnel and the conversion rate.`
            : ""
        }
        onConfirm={() => {
          if (deleting) removeTrial(deleting);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function TrialCard({
  trial,
  now,
  studentName,
  onEdit,
  onDelete,
  onMarkDelivered,
  onLost,
  onConvert,
  onReopen,
}: {
  trial: Trial;
  now: Date;
  studentName?: string;
  onEdit: () => void;
  onDelete: () => void;
  onMarkDelivered: () => void;
  onLost: () => void;
  onConvert: () => void;
  onReopen: () => void;
}) {
  const meta = TRIAL_STATUS_META[trial.status];
  return (
    <li className="rounded-[12px] border border-ink/8 bg-white/55 p-2.5">
      <div className="flex items-start gap-2">
        <Avatar name={trial.name} color={trial.level ? CEFR_META[trial.level].bg : "#c9b6f2"} size={28} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-ink">{trial.name}</p>
          <p className="text-[11px] text-muted tabular">
            {fmtDaySmart(trial.date, now)}
            {trial.time ? ` · ${fmtTime(`2000-01-01T${trial.time}`)}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${trial.name}`}
            title="Edit"
            className="grid size-7 place-items-center rounded-full text-ink/50 transition hover:bg-white hover:text-ink"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${trial.name}`}
            title="Delete"
            className="grid size-7 place-items-center rounded-full text-ink/50 transition hover:bg-white hover:text-danger"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {trial.level ? (
          <span
            className="rounded-[20px] px-1.5 py-[2px] text-[10.5px] font-bold"
            style={{ backgroundColor: CEFR_META[trial.level].bg, color: CEFR_META[trial.level].ink }}
          >
            {trial.level}
          </span>
        ) : (
          <button
            type="button"
            onClick={onEdit}
            title="Assign a level to this trial"
            className="rounded-[20px] border border-ink/15 px-1.5 py-[2px] text-[10.5px] font-semibold text-muted transition hover:border-ink/25 hover:text-ink"
          >
            + Set level
          </button>
        )}
        {trial.source && (
          <span className="text-[10.5px] text-muted">{trial.source}</span>
        )}
        <StatusPill tone={meta.tone} className="h-[19px] px-1.5 text-[10.5px]">
          {meta.label}
        </StatusPill>
      </div>

      {trial.level && <LessonPreview level={trial.level} />}

      {trial.notes && (
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-muted">{trial.notes}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {trial.status === "scheduled" && (
          <>
            <MiniButton onClick={onMarkDelivered}>Mark delivered</MiniButton>
            <MiniButton onClick={onLost} tone="danger">
              Lost
            </MiniButton>
          </>
        )}
        {trial.status === "completed" && (
          <>
            <MiniButton
              onClick={onConvert}
              tone="ok"
              disabled={!trial.level}
              title={
                trial.level
                  ? undefined
                  : "Assign a level to this trial before converting it into a student."
              }
            >
              <MousePointerClick className="size-3" aria-hidden="true" />
              {trial.level ? "Convert" : "Convert · assign a level first"}
            </MiniButton>
            <MiniButton onClick={onLost} tone="danger">
              Lost
            </MiniButton>
          </>
        )}
        {trial.status === "converted" &&
          (trial.convertedStudentId ? (
            <Link
              to={`/students/${trial.convertedStudentId}`}
              className="inline-flex items-center gap-1 rounded-full bg-[#1a932e1f] px-2 py-1 text-[11px] font-semibold text-ok transition hover:bg-[#1a932e2e]"
            >
              <UserRound className="size-3" aria-hidden="true" />
              Open {studentName ?? "student"}
            </Link>
          ) : (
            <span className="text-[10.5px] text-muted">Student record removed</span>
          ))}
        {trial.status === "lost" && <MiniButton onClick={onReopen}>Reopen</MiniButton>}
      </div>
    </li>
  );
}

function LessonPreview({ level }: { level: CEFRLevel }) {
  const lesson = lessonFor(level);
  return (
    <div className="mt-2 rounded-[10px] border border-ink/8 bg-white/60 px-2.5 py-2">
      {/* Student-facing: `/materials` is the copy the student gets, not a plan. */}
      <Link
        to={`/materials?level=${level}`}
        title={`Open the student-facing ${level} material`}
        aria-label={`Open the student-facing ${level} material: ${lesson.title}`}
        className="block truncate text-left text-[11.5px] font-semibold text-ink transition hover:text-brand"
      >
        {lesson.title}
      </Link>
      <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-muted">{lesson.promise}</p>
      <p className="mt-1 text-[10.5px] text-ink/45 tabular">
        {lesson.durationMin} min · {lesson.vocab.length} words · {lesson.exercises.length} exercises
      </p>
      {/* The reason a level gets assigned at all: one click to the lesson, so a
          trial call can be taught from this screen instead of via a PDF. */}
      <Link
        to={`/trial/${level}`}
        title="your tutor sheet for this trial"
        className="mt-1.5 flex w-full items-center justify-center gap-1 rounded-full bg-[#e65f2b1f] px-2 py-1 text-[11px] font-semibold text-brand transition hover:bg-[#e65f2b2e] active:scale-[0.98]"
      >
        <PlayCircle className="size-3" aria-hidden="true" />
        Open playbook
      </Link>
    </div>
  );
}

function MiniButton({
  children,
  onClick,
  tone = "neutral",
  disabled = false,
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "neutral" | "ok" | "danger";
  disabled?: boolean;
  title?: string;
}) {
  const toneClass =
    tone === "ok"
      ? "bg-[#1a932e1f] text-ok hover:bg-[#1a932e2e]"
      : tone === "danger"
        ? "bg-[#ee201c14] text-danger hover:bg-[#ee201c24]"
        : "bg-white text-ink/80 hover:bg-white hover:text-ink";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${toneClass}`}
    >
      {children}
    </button>
  );
}

function StatTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card className="flex h-full flex-col gap-2 p-[18px]">
      <p className="truncate text-[13px] text-ink/70">{label}</p>
      <p className="text-[26px] leading-none font-bold tracking-[-0.01em] text-ink tabular">{value}</p>
      <p className="text-[11px] leading-tight text-muted">{hint}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit modal                                                 */
/* ------------------------------------------------------------------ */

function TrialModal({
  open,
  editing,
  onClose,
}: {
  open: boolean;
  editing: Trial | null;
  onClose: () => void;
}) {
  const { addTrial, updateTrial } = useStore();
  const toast = useToast();
  const [form, setForm] = useState<TrialForm>(() => emptyForm());
  const [errors, setErrors] = useState<{ name?: string }>({});

  useEffect(() => {
    if (!open) return;
    setForm(
      editing
        ? {
            name: editing.name,
            email: editing.email ?? "",
            date: editing.date,
            time: editing.time ?? "",
            level: editing.level ?? "",
            source: editing.source ?? "Instagram",
            notes: editing.notes ?? "",
            status: editing.status,
          }
        : emptyForm(),
    );
    setErrors({});
  }, [open, editing]);

  const patch = (next: Partial<TrialForm>) => setForm((prev) => ({ ...prev, ...next }));

  const save = () => {
    if (!form.name.trim()) {
      setErrors({ name: "Add the lead's name." });
      return;
    }
    setErrors({});

    const values: TrialInput = {
      name: form.name.trim(),
      email: form.email.trim() || undefined,
      date: form.date,
      time: form.time || undefined,
      status: form.status,
      level: form.level || undefined,
      source: form.source || undefined,
      notes: form.notes.trim() || undefined,
    };

    toast.promise(
      () => {
        if (editing) updateTrial(editing.id, values);
        else addTrial(values);
        return values.name;
      },
      {
        loading: editing ? "Saving trial…" : "Adding trial…",
        success: [
          editing ? "Trial updated" : "Trial added",
          `${values.name} · ${form.date}${form.time ? ` ${form.time}` : ""}`,
        ],
      },
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit trial" : "Add a trial lesson"}
      description="Log the lead and the slot — the follow-up buttons live on the card."
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={save}>
            {editing ? "Save changes" : "Add trial"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" htmlFor="trial-name" required error={errors.name} className="sm:col-span-2">
          <input
            id="trial-name"
            className="field"
            value={form.name}
            placeholder="Dina Samir"
            aria-invalid={Boolean(errors.name)}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </FormField>

        <FormField label="Email" htmlFor="trial-email" className="sm:col-span-2">
          <input
            id="trial-email"
            type="email"
            className="field"
            value={form.email}
            placeholder="lead@example.com"
            onChange={(e) => patch({ email: e.target.value })}
          />
        </FormField>

        <FormField label="Date" htmlFor="trial-date" required>
          <input
            id="trial-date"
            type="date"
            className="field"
            value={form.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </FormField>
        <FormField label="Time" htmlFor="trial-time">
          <input
            id="trial-time"
            type="time"
            className="field"
            value={form.time}
            onChange={(e) => patch({ time: e.target.value })}
          />
        </FormField>

        <FormField
          label="Level (optional)"
          htmlFor="trial-level"
          hint="Known after the trial call."
        >
          <select
            id="trial-level"
            className="field"
            value={form.level}
            onChange={(e) => patch({ level: e.target.value as CEFRLevel | "" })}
          >
            <option value="">Not assessed yet</option>
            {CEFR_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level} · {CEFR_META[level].name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Source" htmlFor="trial-source">
          <select
            id="trial-source"
            className="field"
            value={form.source}
            onChange={(e) => patch({ source: e.target.value })}
          >
            {SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </FormField>

        {editing && (
          <FormField
            label="Status"
            htmlFor="trial-status"
            hint="Editing this moves the card between columns."
            className="sm:col-span-2"
          >
            <select
              id="trial-status"
              className="field"
              value={form.status}
              onChange={(e) => patch({ status: e.target.value as TrialStatus })}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {TRIAL_STATUS_META[status].label}
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField label="Notes" htmlFor="trial-notes" className="sm:col-span-2">
          <textarea
            id="trial-notes"
            className="field"
            rows={3}
            value={form.notes}
            placeholder="Goals, level evidence, what to offer next…"
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </FormField>
      </div>
    </Modal>
  );
}
