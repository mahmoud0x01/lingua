import { useEffect, useId, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button, FormField } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { parseListInput, targetLevelFor } from "@/lib/plans";
import { toISODate } from "@/lib/format";
import { AVATAR_TINTS } from "@/lib/labels";
import { CEFR_LEVELS, PROGRAMMES, STUDENT_STATUSES } from "@/types";
import type { CEFRLevel, Programme, Student, StudentStatus } from "@/types";

interface FormState {
  name: string;
  email: string;
  phone: string;
  programme: Programme;
  startLevel: CEFRLevel;
  currentLevel: CEFRLevel;
  targetLevel: CEFRLevel;
  status: StudentStatus;
  hourlyRate: string;
  weeklyHours: string;
  startDate: string;
  goals: string;
  notes: string;
  weakPoints: string;
  strongPoints: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  hourlyRate?: string;
  weeklyHours?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function emptyForm(defaultRate: number): FormState {
  return {
    name: "",
    email: "",
    phone: "",
    programme: "General English",
    startLevel: "A2",
    currentLevel: "A2",
    targetLevel: targetLevelFor("A2"),
    status: "on_track",
    hourlyRate: String(defaultRate || 30),
    weeklyHours: "2",
    startDate: toISODate(new Date()),
    goals: "",
    notes: "",
    weakPoints: "",
    strongPoints: "",
  };
}

function fromStudent(student: Student): FormState {
  return {
    name: student.name,
    email: student.email,
    phone: student.phone ?? "",
    programme: student.programme,
    startLevel: student.startLevel,
    currentLevel: student.currentLevel,
    targetLevel: student.targetLevel,
    status: student.status,
    hourlyRate: String(student.hourlyRate),
    weeklyHours: String(student.weeklyHours),
    startDate: student.startDate,
    goals: student.goals,
    notes: student.notes ?? "",
    weakPoints: student.weakPoints.join("\n"),
    strongPoints: student.strongPoints.join("\n"),
  };
}

export function StudentFormModal({
  open,
  onClose,
  student,
}: {
  open: boolean;
  onClose: () => void;
  student?: Student;
}) {
  const { state, addStudent, updateStudent } = useStore();
  const toast = useToast();
  const uid = useId();
  const defaultRate = state.settings.defaultHourlyRate;
  const [form, setForm] = useState<FormState>(() => emptyForm(defaultRate));
  const [errors, setErrors] = useState<FormErrors>({});
  const targetTouched = useRef(false);
  const currentTouched = useRef(false);

  const seed = open ? (student?.id ?? "new") : "closed";

  useEffect(() => {
    if (!open) return;
    setForm(student ? fromStudent(student) : emptyForm(defaultRate));
    setErrors({});
    targetTouched.current = false;
    currentTouched.current = Boolean(student);
    // Reset only when the modal opens or switches target student.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const patch = (next: Partial<FormState>) => {
    setForm((prev) => ({ ...prev, ...next }));
    setErrors((prev) => {
      const nextErrors = { ...prev };
      for (const key of Object.keys(next) as (keyof FormState)[]) {
        if (key in nextErrors) delete nextErrors[key as keyof FormErrors];
      }
      return nextErrors;
    });
  };

  const changeStartLevel = (level: CEFRLevel) => {
    setForm((prev) => {
      const next: FormState = { ...prev, startLevel: level };
      if (!targetTouched.current) next.targetLevel = targetLevelFor(level);
      if (!currentTouched.current) next.currentLevel = level;
      return next;
    });
  };

  const submit = () => {
    const nextErrors: FormErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const hourlyRate = Number(form.hourlyRate);
    const weeklyHours = Number(form.weeklyHours);

    if (!name) nextErrors.name = "Add the student's full name.";
    if (!email) nextErrors.email = "Add an email so you can send materials.";
    else if (!EMAIL_RE.test(email)) nextErrors.email = "That email doesn't look right.";
    if (!form.hourlyRate.trim() || !Number.isFinite(hourlyRate) || hourlyRate <= 0) {
      nextErrors.hourlyRate = "Use an hourly rate above zero.";
    }
    if (!form.weeklyHours.trim() || !Number.isFinite(weeklyHours) || weeklyHours < 0) {
      nextErrors.weeklyHours = "Weekly hours can't be negative.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const shared = {
      name,
      email,
      phone: form.phone.trim() || undefined,
      programme: form.programme,
      startLevel: form.startLevel,
      currentLevel: form.currentLevel,
      targetLevel: form.targetLevel,
      status: form.status,
      hourlyRate,
      weeklyHours,
      startDate: form.startDate || toISODate(new Date()),
      goals: form.goals.trim(),
      notes: form.notes.trim() || undefined,
      weakPoints: parseListInput(form.weakPoints),
      strongPoints: parseListInput(form.strongPoints),
    };

    if (student) {
      updateStudent(student.id, shared);
      toast.notify("Student updated", name);
    } else {
      addStudent({
        ...shared,
        color: AVATAR_TINTS[state.students.length % AVATAR_TINTS.length],
        progress: 0,
      });
      toast.notify("Student added", `${name} · ${form.programme}`);
    }
    onClose();
  };

  const id = (key: string) => `${uid}-${key}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={student ? "Edit student" : "Add student"}
      description={
        student
          ? "Update the learner's path, rate and focus. Plan progress stays with the study plan."
          : "Capture the essentials now — you can generate a study plan from the Plans page."
      }
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={submit}>
            {student ? "Save changes" : "Add student"}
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
          <FormField label="Full name" htmlFor={id("name")} error={errors.name} required>
            <input
              id={id("name")}
              className="field"
              value={form.name}
              data-autofocus
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="Sara Haddad"
            />
          </FormField>
          <FormField label="Email" htmlFor={id("email")} error={errors.email} required>
            <input
              id={id("email")}
              type="email"
              className="field"
              value={form.email}
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              onChange={(e) => patch({ email: e.target.value })}
              placeholder="sara@example.com"
            />
          </FormField>
          <FormField label="Phone" htmlFor={id("phone")} hint="Optional — used for lesson reminders.">
            <input
              id={id("phone")}
              className="field"
              value={form.phone}
              autoComplete="tel"
              onChange={(e) => patch({ phone: e.target.value })}
              placeholder="+1 555 0134"
            />
          </FormField>
          <FormField label="Programme" htmlFor={id("programme")}>
            <select
              id={id("programme")}
              className="field"
              value={form.programme}
              onChange={(e) => patch({ programme: e.target.value as Programme })}
            >
              {PROGRAMMES.map((programme) => (
                <option key={programme} value={programme}>
                  {programme}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <fieldset className="flex min-w-0 flex-col gap-3.5">
          <legend className="mb-1 text-xs font-semibold tracking-[0.01em] text-ink/75">LEVEL PATH</legend>
          <div className="grid gap-3.5 sm:grid-cols-3">
            <FormField label="Start level" htmlFor={id("start")}>
              <select
                id={id("start")}
                className="field"
                value={form.startLevel}
                onChange={(e) => changeStartLevel(e.target.value as CEFRLevel)}
              >
                {CEFR_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Current level" htmlFor={id("current")}>
              <select
                id={id("current")}
                className="field"
                value={form.currentLevel}
                onChange={(e) => {
                  currentTouched.current = true;
                  patch({ currentLevel: e.target.value as CEFRLevel });
                }}
              >
                {CEFR_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              label="Target level"
              htmlFor={id("target")}
              hint={`Program target for ${form.startLevel} is ${targetLevelFor(form.startLevel)}.`}
            >
              <select
                id={id("target")}
                className="field"
                value={form.targetLevel}
                onChange={(e) => {
                  targetTouched.current = true;
                  patch({ targetLevel: e.target.value as CEFRLevel });
                }}
              >
                {CEFR_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </fieldset>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField
            label={`Hourly rate (${state.settings.currency})`}
            htmlFor={id("rate")}
            error={errors.hourlyRate}
            required
          >
            <input
              id={id("rate")}
              type="number"
              min={0}
              step="0.5"
              inputMode="decimal"
              className="field tabular"
              value={form.hourlyRate}
              aria-invalid={errors.hourlyRate ? true : undefined}
              onChange={(e) => patch({ hourlyRate: e.target.value })}
            />
          </FormField>
          <FormField label="Weekly hours" htmlFor={id("weekly")} error={errors.weeklyHours}>
            <input
              id={id("weekly")}
              type="number"
              min={0}
              step="0.5"
              inputMode="decimal"
              className="field tabular"
              value={form.weeklyHours}
              aria-invalid={errors.weeklyHours ? true : undefined}
              onChange={(e) => patch({ weeklyHours: e.target.value })}
            />
          </FormField>
          <FormField label="Start date" htmlFor={id("date")}>
            <input
              id={id("date")}
              type="date"
              className="field"
              value={form.startDate}
              onChange={(e) => patch({ startDate: e.target.value })}
            />
          </FormField>
          <FormField label="Status" htmlFor={id("status")}>
            <select
              id={id("status")}
              className="field"
              value={form.status}
              onChange={(e) => patch({ status: e.target.value as StudentStatus })}
            >
              {STUDENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === "on_track"
                    ? "On track"
                    : status === "behind"
                      ? "Delayed"
                      : status === "at_risk"
                        ? "At risk"
                        : "Completed"}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Goals" htmlFor={id("goals")} hint="What is this learner working towards?">
          <textarea
            id={id("goals")}
            className="field"
            value={form.goals}
            onChange={(e) => patch({ goals: e.target.value })}
            placeholder="Present confidently in quarterly reviews with the London team."
          />
        </FormField>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField label="Weak points" htmlFor={id("weak")} hint="One per line.">
            <textarea
              id={id("weak")}
              className="field"
              value={form.weakPoints}
              onChange={(e) => patch({ weakPoints: e.target.value })}
              placeholder={"Past simple accuracy\nConnected speech"}
            />
          </FormField>
          <FormField label="Strong points" htmlFor={id("strong")} hint="One per line.">
            <textarea
              id={id("strong")}
              className="field"
              value={form.strongPoints}
              onChange={(e) => patch({ strongPoints: e.target.value })}
              placeholder={"Reading comprehension\nWarm, easy rapport"}
            />
          </FormField>
        </div>

        <FormField label="Notes" htmlFor={id("notes")} hint="Private notes — never shown in exports.">
          <textarea
            id={id("notes")}
            className="field"
            value={form.notes}
            onChange={(e) => patch({ notes: e.target.value })}
            placeholder="Prefers evening lessons. Invoice monthly on the 1st."
          />
        </FormField>

        <button type="submit" className="sr-only">
          Save student
        </button>
      </form>
    </Modal>
  );
}
