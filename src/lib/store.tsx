import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AppState,
  CEFRLevel,
  Material,
  MaterialInput,
  Payment,
  PaymentInput,
  Session,
  SessionInput,
  Settings,
  Student,
  StudentInput,
  StudyPlan,
  Trial,
  TrialInput,
} from "@/types";
import { CEFR_LEVELS } from "@/types";
import type { ExamResult } from "./exam/types";
import { createEmptyState } from "./initialState";
import { generateApiKey, toISODate, uid } from "./format";
import { AVATAR_TINTS } from "./labels";
import { planProgress, syncPlanProgress, targetLevelFor } from "./plans";

const STORAGE_KEY = "lingua.state.v2";

const LEVEL_SET = new Set<CEFRLevel>(CEFR_LEVELS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

/**
 * A persisted CEFR field must be one of the six real keys.
 *
 * `"B2 "`, `"b1"` or a level that no longer exists passes a `typeof === "string"`
 * check but resolves to `undefined` in `lessonFor`, and the next `.title` read on
 * that undefined blanks the whole page. A field the types mark as required has to
 * be present; an optional one may be absent.
 */
function hasValidLevel(record: unknown, key: string, required: boolean): boolean {
  if (!isRecord(record)) return false;
  const value = record[key];
  if (value === undefined || value === null) return !required;
  return typeof value === "string" && LEVEL_SET.has(value as CEFRLevel);
}

function isValidState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<AppState>;
  const collectionsOk =
    s.version === 1 &&
    Array.isArray(s.students) &&
    Array.isArray(s.sessions) &&
    Array.isArray(s.payments) &&
    Array.isArray(s.trials) &&
    Array.isArray(s.materials) &&
    Array.isArray(s.plans) &&
    (s.examResults === undefined || Array.isArray(s.examResults)) &&
    !!s.settings &&
    typeof s.settings === "object";
  if (!collectionsOk) return false;
  const { students, trials, plans } = s as Required<
    Pick<AppState, "students" | "trials" | "plans">
  >;

  // Level-bearing fields are the ones a bad backup turns into a crash far from
  // the import: `startLevel`/`currentLevel`/`targetLevel` are required on a
  // student, `level` is optional on a trial, and a plan carries its two ends.
  const studentsOk = students.every(
    (student) =>
      hasValidLevel(student, "startLevel", true) &&
      hasValidLevel(student, "currentLevel", true) &&
      hasValidLevel(student, "targetLevel", true),
  );
  if (!studentsOk) return false;
  if (!trials.every((trial) => hasValidLevel(trial, "level", false))) return false;
  const plansOk = plans.every(
    (plan) => hasValidLevel(plan, "startLevel", true) && hasValidLevel(plan, "targetLevel", true),
  );
  if (!plansOk) return false;
  // An entrance-test result names its paper and its placement band; the results
  // screens look those up in CEFR_META, so the same gap applies.
  const results = (s as Partial<AppState>).examResults ?? [];
  return results.every(
    (result) =>
      hasValidLevel(result, "level", true) &&
      hasValidLevel(result, "rangeLow", true) &&
      hasValidLevel(result, "rangeHigh", true),
  );
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidState(parsed)) {
        if (!parsed.settings.apiKey) {
          parsed.settings.apiKey = generateApiKey();
        }
        // Results were added after the first release; a stored studio simply
        // has none yet rather than being discarded.
        if (!Array.isArray(parsed.examResults)) parsed.examResults = [];
        return parsed;
      }
    }
  } catch {
    // Corrupt or unavailable storage — start from an empty studio.
  }
  const fresh = createEmptyState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Storage may be blocked (private mode); the app still works in memory.
  }
  return fresh;
}

export type ImportResult = { ok: true } | { ok: false; error: string };

/**
 * `convertTrial` used to return `null` for two unrelated outcomes, so the UI
 * reported "already converted" even for a trial that simply had no level yet.
 */
export type ConvertTrialResult =
  | { ok: true; student: Student }
  | { ok: false; reason: "converted" | "no-level" | "missing" };

export interface StoreValue {
  state: AppState;
  // students
  addStudent: (input: StudentInput) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  // sessions
  addSession: (input: SessionInput) => Session;
  updateSession: (id: string, patch: Partial<Session>) => void;
  deleteSession: (id: string) => void;
  toggleSessionDone: (id: string) => void;
  // payments
  addPayment: (input: PaymentInput) => Payment;
  updatePayment: (id: string, patch: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  // trials
  addTrial: (input: TrialInput) => Trial;
  updateTrial: (id: string, patch: Partial<Trial>) => void;
  deleteTrial: (id: string) => void;
  convertTrial: (id: string) => ConvertTrialResult;
  // materials
  addMaterial: (input: MaterialInput) => Material;
  updateMaterial: (id: string, patch: Partial<Material>) => void;
  deleteMaterial: (id: string) => void;
  cycleMaterialStatus: (id: string) => void;
  // study plans
  savePlan: (plan: StudyPlan) => void;
  updatePlan: (id: string, patch: Partial<StudyPlan>) => void;
  togglePlanModule: (planId: string, moduleId: string) => void;
  deletePlan: (id: string) => void;
  // entrance test
  saveExamResult: (result: ExamResult) => void;
  deleteExamResult: (id: string) => void;
  // settings + data
  updateSettings: (patch: Partial<Settings>) => void;
  regenerateApiKey: () => string;
  exportData: () => string;
  importData: (json: string) => ImportResult;
  resetData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  // Mirrors of the latest state and of the trials being converted right now.
  // Both are read synchronously by `convertTrial`, whose decisions must not
  // depend on a closure captured before the last render.
  const stateRef = useRef(state);
  const convertingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    stateRef.current = state;
    // Every conversion commits a new state in the same tick it is claimed, so
    // the guard only has to survive until the next commit. Clearing it here
    // keeps a re-converted trial (reopened by hand, then converted again)
    // from being locked out for the rest of the session.
    convertingRef.current.clear();
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / privacy-mode write errors.
    }
  }, [state]);

  const addStudent = useCallback((input: StudentInput) => {
    const student: Student = {
      ...input,
      id: uid("stu"),
      createdAt: new Date().toISOString(),
      progress: input.progress ?? 0,
      planId: undefined,
    };
    setState((prev) => ({ ...prev, students: [...prev.students, student] }));
    return student;
  }, []);

  const updateStudent = useCallback((id: string, patch: Partial<Student>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      sessions: prev.sessions.filter((s) => s.studentId !== id),
      payments: prev.payments.filter((p) => p.studentId !== id),
      materials: prev.materials.filter((m) => m.studentId !== id),
      plans: prev.plans.filter((p) => p.studentId !== id),
      trials: prev.trials.map((t) =>
        t.convertedStudentId === id ? { ...t, convertedStudentId: undefined } : t,
      ),
    }));
  }, []);

  const addSession = useCallback((input: SessionInput) => {
    const session: Session = { ...input, id: uid("ses") };
    setState((prev) => ({ ...prev, sessions: [...prev.sessions, session] }));
    return session;
  }, []);

  const updateSession = useCallback((id: string, patch: Partial<Session>) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, sessions: prev.sessions.filter((s) => s.id !== id) }));
  }, []);

  const toggleSessionDone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "completed" ? "scheduled" : "completed" }
          : s,
      ),
    }));
  }, []);

  const addPayment = useCallback((input: PaymentInput) => {
    const payment: Payment = { ...input, id: uid("pay") };
    setState((prev) => ({ ...prev, payments: [payment, ...prev.payments] }));
    return payment;
  }, []);

  const updatePayment = useCallback((id: string, patch: Partial<Payment>) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deletePayment = useCallback((id: string) => {
    setState((prev) => ({ ...prev, payments: prev.payments.filter((p) => p.id !== id) }));
  }, []);

  const addTrial = useCallback((input: TrialInput) => {
    const trial: Trial = { ...input, id: uid("trl") };
    setState((prev) => ({ ...prev, trials: [trial, ...prev.trials] }));
    return trial;
  }, []);

  const updateTrial = useCallback((id: string, patch: Partial<Trial>) => {
    setState((prev) => ({
      ...prev,
      trials: prev.trials.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTrial = useCallback((id: string) => {
    setState((prev) => ({ ...prev, trials: prev.trials.filter((t) => t.id !== id) }));
  }, []);

  const convertTrial = useCallback((id: string): ConvertTrialResult => {
    // Two clicks in one frame used to append two students: both read the same
    // stale trial list and both saw a trial that was not converted yet. The
    // in-flight set is written synchronously, so the second click is refused
    // before React has re-rendered anything.
    if (convertingRef.current.has(id)) return { ok: false, reason: "converted" };
    const current = stateRef.current;
    const trial = current.trials.find((t) => t.id === id);
    if (!trial) return { ok: false, reason: "missing" };
    if (trial.status === "converted" || trial.convertedStudentId) {
      return { ok: false, reason: "converted" };
    }
    if (!trial.level) return { ok: false, reason: "no-level" };
    const startLevel = trial.level;
    const student: Student = {
      id: uid("stu"),
      name: trial.name,
      email: trial.email ?? "",
      programme: "General English",
      startLevel,
      currentLevel: startLevel,
      targetLevel: targetLevelFor(startLevel),
      status: "on_track",
      hourlyRate: current.settings.defaultHourlyRate,
      weeklyHours: 2,
      startDate: toISODate(new Date()),
      goals: trial.notes?.trim() || "Converted from a trial lesson.",
      notes: trial.notes,
      weakPoints: [],
      strongPoints: [],
      color: AVATAR_TINTS[current.students.length % AVATAR_TINTS.length],
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    convertingRef.current.add(id);
    setState((prev) => {
      // The list inside the updater is the only trustworthy one: if the trial
      // is already converted there, this call lost the race and adds nothing.
      const live = prev.trials.find((t) => t.id === id);
      if (!live || live.status === "converted") return prev;
      return {
        ...prev,
        students: [...prev.students, student],
        trials: prev.trials.map((t) =>
          t.id === id
            ? { ...t, status: "converted" as const, convertedStudentId: student.id }
            : t,
        ),
      };
    });
    return { ok: true, student };
  }, []);

  const addMaterial = useCallback((input: MaterialInput) => {
    const material: Material = { ...input, id: uid("mat") };
    setState((prev) => ({ ...prev, materials: [...prev.materials, material] }));
    return material;
  }, []);

  const updateMaterial = useCallback((id: string, patch: Partial<Material>) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const deleteMaterial = useCallback((id: string) => {
    setState((prev) => ({ ...prev, materials: prev.materials.filter((m) => m.id !== id) }));
  }, []);

  const cycleMaterialStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => {
        if (m.id !== id) return m;
        const next: Material["status"] =
          m.status === "todo" ? "in_progress" : m.status === "in_progress" ? "ready" : "todo";
        return { ...m, status: next };
      }),
    }));
  }, []);

  const savePlan = useCallback((plan: StudyPlan) => {
    setState((prev) => {
      // Replace any earlier plan for the same student, or the same id.
      const plans = [
        ...prev.plans.filter(
          (p) => p.id !== plan.id && (!plan.studentId || p.studentId !== plan.studentId),
        ),
        plan,
      ];
      const students = plan.studentId
        ? prev.students.map((s) =>
            s.id === plan.studentId
              ? { ...s, planId: plan.id, progress: planProgress(plan) }
              : s,
          )
        : prev.students;
      return { ...prev, plans, students };
    });
  }, []);

  const updatePlan = useCallback((id: string, patch: Partial<StudyPlan>) => {
    setState((prev) => {
      const target = prev.plans.find((p) => p.id === id);
      if (!target) return prev;
      const next: StudyPlan = { ...target, ...patch };
      const plans = prev.plans.map((p) => (p.id === id ? next : p));
      const students = next.studentId
        ? prev.students.map((s) =>
            s.id === next.studentId ? { ...s, progress: planProgress(next) } : s,
          )
        : prev.students;
      return { ...prev, plans, students };
    });
  }, []);

  const togglePlanModule = useCallback((planId: string, moduleId: string) => {
    setState((prev) => {
      const plan = prev.plans.find((p) => p.id === planId);
      if (!plan) return prev;
      const target = plan.modules.find((m) => m.id === moduleId);
      if (!target) return prev;
      const willBeDone = target.status !== "done";
      const doneCount = plan.modules.filter((m) =>
        m.id === moduleId ? willBeDone : m.status === "done",
      ).length;
      const next = syncPlanProgress(plan, doneCount);
      const plans = prev.plans.map((p) => (p.id === planId ? next : p));
      const students = next.studentId
        ? prev.students.map((s) =>
            s.id === next.studentId ? { ...s, progress: planProgress(next) } : s,
          )
        : prev.students;
      return { ...prev, plans, students };
    });
  }, []);

  const deletePlan = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== id),
      students: prev.students.map((s) => {
        if (s.planId !== id) return s;
        const next = { ...s, planId: undefined };
        return next;
      }),
    }));
  }, []);

  const saveExamResult = useCallback((result: ExamResult) => {
    setState((prev) => ({
      ...prev,
      examResults: [result, ...prev.examResults.filter((r) => r.id !== result.id)],
    }));
  }, []);

  const deleteExamResult = useCallback((id: string) => {
    setState((prev) => ({ ...prev, examResults: prev.examResults.filter((r) => r.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const regenerateApiKey = useCallback(() => {
    const apiKey = generateApiKey();
    const keyCreatedAt = new Date().toISOString();
    setState((prev) => ({ ...prev, settings: { ...prev.settings, apiKey, keyCreatedAt } }));
    return apiKey;
  }, []);

  const exportData = useCallback(() => {
    return JSON.stringify(
      { ...state, exportedFrom: "Lingua", exportedAt: new Date().toISOString() },
      null,
      2,
    );
  }, [state]);

  const importData = useCallback((json: string): ImportResult => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      return { ok: false, error: "That file isn't valid JSON. Check you picked a Lingua export." };
    }
    if (!isValidState(parsed)) {
      return {
        ok: false,
        error:
          "This backup is missing required Lingua collections (students, sessions, payments, trials, materials, plans, settings).",
      };
    }
    const next: AppState = {
      ...parsed,
      examResults: Array.isArray(parsed.examResults) ? parsed.examResults : [],
      settings: {
        ...createEmptyState().settings,
        ...parsed.settings,
        apiKey: parsed.settings.apiKey || generateApiKey(),
      },
    };
    setState(next);
    return { ok: true };
  }, []);

  const resetData = useCallback(() => {
    setState(createEmptyState());
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      addStudent,
      updateStudent,
      deleteStudent,
      addSession,
      updateSession,
      deleteSession,
      toggleSessionDone,
      addPayment,
      updatePayment,
      deletePayment,
      addTrial,
      updateTrial,
      deleteTrial,
      convertTrial,
      addMaterial,
      updateMaterial,
      deleteMaterial,
      cycleMaterialStatus,
      savePlan,
      updatePlan,
      togglePlanModule,
      deletePlan,
      updateSettings,
      regenerateApiKey,
      exportData,
      saveExamResult,
      deleteExamResult,
      importData,
      resetData,
    }),
    [
      state,
      addStudent,
      updateStudent,
      deleteStudent,
      addSession,
      updateSession,
      deleteSession,
      toggleSessionDone,
      addPayment,
      updatePayment,
      deletePayment,
      addTrial,
      updateTrial,
      deleteTrial,
      convertTrial,
      addMaterial,
      updateMaterial,
      deleteMaterial,
      cycleMaterialStatus,
      savePlan,
      updatePlan,
      togglePlanModule,
      deletePlan,
      updateSettings,
      regenerateApiKey,
      exportData,
      saveExamResult,
      deleteExamResult,
      importData,
      resetData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react/only-export-components
export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
