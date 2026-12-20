import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  Download,
  FileDown,
  GraduationCap,
  Plus,
  Route,
  Search,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormField,
  IconButton,
  LinearBar,
  ProgressRing,
  StatusPill,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { CEFR_META, PILL_TONE_HEX, PLAN_MODULE_STATUS_META } from "@/lib/labels";
import {
  generatePlan,
  parseListInput,
  planDoneCount,
  planMarkdown,
  planProgress,
  syncPlanProgress,
  targetLevelFor,
} from "@/lib/plans";
import { downloadText, fmtHours, fmtDaySmart, initials } from "@/lib/format";
import type { CEFRLevel, PlanModule, StudyPlan } from "@/types";
import { CEFR_LEVELS } from "@/types";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function StudyPlans() {
  const { state, savePlan, togglePlanModule, deletePlan } = useStore();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "linked" | "manual">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeStudentId, setIntakeStudentId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<StudyPlan | null>(null);

  /* --- URL contract ------------------------------------------------ */
  const wantsNew = searchParams.get("new") === "1";
  const urlStudentId = searchParams.get("studentId") ?? "";

  useEffect(() => {
    if (!wantsNew && !urlStudentId) return;
    setIntakeStudentId(urlStudentId);
    setIntakeOpen(true);
  }, [wantsNew, urlStudentId]);

  const clearUrlParams = () => {
    if (!searchParams.has("new") && !searchParams.has("studentId")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("new");
    next.delete("studentId");
    setSearchParams(next, { replace: true });
  };

  const closeIntake = () => {
    setIntakeOpen(false);
    clearUrlParams();
  };

  const openIntake = () => {
    setIntakeStudentId("");
    setIntakeOpen(true);
  };

  /* --- Derived ----------------------------------------------------- */
  const plans = useMemo(
    () =>
      [...state.plans].sort(
        (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime(),
      ),
    [state.plans],
  );

  const studentsById = useMemo(() => new Map(state.students.map((s) => [s.id, s])), [state.students]);

  const visiblePlans = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return plans.filter((p) => {
      if (sourceFilter === "linked" && !p.studentId) return false;
      if (sourceFilter === "manual" && p.studentId) return false;
      if (!needle) return true;
      return `${p.studentName} ${p.startLevel} ${p.targetLevel} ${p.summary}`.toLowerCase().includes(needle);
    });
  }, [plans, query, sourceFilter]);

  const selected = useMemo(() => {
    if (selectedId) {
      const found = plans.find((p) => p.id === selectedId);
      if (found) return found;
    }
    return visiblePlans[0] ?? plans[0] ?? null;
  }, [plans, visiblePlans, selectedId]);

  const stats = useMemo(() => {
    const onPlan = state.students.filter((s) => s.planId).length;
    const avg =
      plans.length === 0
        ? 0
        : Math.round(plans.reduce((sum, p) => sum + planProgress(p), 0) / plans.length);
    const reachingC1 = plans.filter((p) => p.targetLevel === "C1").length;
    const reachingB2 = plans.filter((p) => p.targetLevel === "B2").length;
    const doneModules = plans.reduce((sum, p) => sum + planDoneCount(p), 0);
    return {
      total: plans.length,
      onPlan,
      totalStudents: state.students.length,
      avg,
      reachingC1,
      reachingB2,
      doneModules,
      prospects: plans.filter((p) => !p.studentId).length,
    };
  }, [plans, state.students]);

  /* --- Actions ----------------------------------------------------- */
  const handleGenerated = (plan: StudyPlan) => {
    savePlan(plan);
    setSelectedId(plan.id);
    setIntakeOpen(false);
    clearUrlParams();
    toast.notify(
      "Study plan generated",
      `${plan.studentName} · ${plan.startLevel} → ${plan.targetLevel} · ~${plan.totalWeeks} weeks`,
    );
  };

  const toggleModule = (plan: StudyPlan, module: PlanModule) => {
    togglePlanModule(plan.id, module.id);
    toast.notify(
      module.status === "done" ? "Module reopened" : "Module completed",
      `${plan.studentName} · ${module.title}`,
    );
  };

  const exportMarkdown = (plan: StudyPlan) => {
    const md = planMarkdown(plan, state.settings.currency);
    const slug = plan.studentName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    downloadText(`study-plan-${slug || "student"}.md`, md, "text/markdown");
    toast.notify("Markdown exported", `study-plan-${slug || "student"}.md`);
  };

  const copyMarkdown = async (plan: StudyPlan) => {
    const md = planMarkdown(plan, state.settings.currency);
    try {
      await navigator.clipboard.writeText(md);
      toast.notify("Plan copied", "Markdown is on your clipboard.");
    } catch {
      toast.notify("Couldn't copy", "Your browser blocked clipboard access — use Export markdown instead.");
    }
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[68ch]">
            <h2 className="card-title">Study plans</h2>
            <p className="mt-1.5 text-sm text-muted">
              Entrance test in, CEFR pathway out — A1/A2 → B2, B1/B2 → C1, C1/C2 → C2.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="brand" size="sm" onClick={openIntake}>
              <Plus className="size-4" aria-hidden="true" />
              New plan
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Plan overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile
            label="Plans generated"
            value={stats.total}
            context={`${stats.doneModules} modules completed across every plan`}
            icon={<Route className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />}
            tint="#d398e7"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile
            label="Students on a plan"
            value={stats.onPlan}
            suffix={`/${stats.totalStudents}`}
            context={
              stats.prospects > 0
                ? `${stats.prospects} prospect plan${stats.prospects === 1 ? "" : "s"} not yet linked`
                : "Every plan is linked to a student"
            }
            icon={<Users className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />}
            tint="#e89271"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile
            label="Avg plan progress"
            value={stats.avg}
            suffix="%"
            context="Modules marked done, averaged over every plan"
            icon={<GraduationCap className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />}
            tint="#70a1e5"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="Targeting C1"
            value={stats.reachingC1}
            context={`${stats.reachingB2} plan${stats.reachingB2 === 1 ? "" : "s"} stop at B2`}
            icon={<Sparkles className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />}
            tint="#f0c274"
          />
        </AnimatedContent>
      </section>

      {plans.length === 0 ? (
        <EmptyState
          icon={<Route className="size-5" aria-hidden="true" />}
          title="No study plans yet"
          description="Run an entrance test, then turn it into a pathway from where the student is to where they need to be."
          action={
            <Button variant="brand" size="sm" onClick={openIntake}>
              <Plus className="size-4" aria-hidden="true" />
              Generate the first plan
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-[30px]">
          <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.05}>
            <Card className="flex h-full flex-col p-[14px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="section-title">Plans</h3>
                <select
                  className="field h-[34px] w-auto min-w-[128px]"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
                  aria-label="Filter plans"
                >
                  <option value="all">All plans</option>
                  <option value="linked">Linked to a student</option>
                  <option value="manual">Prospect plans</option>
                </select>
              </div>
              <label className="relative mt-2.5 block">
                <span className="sr-only">Search plans</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="field h-[34px] pl-9"
                  value={query}
                  placeholder="Search student, level or wording"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className="mt-2 border-t border-ink/10" />
              {visiblePlans.length === 0 ? (
                <p className="py-6 text-[12.5px] text-muted">No plans match that search.</p>
              ) : (
                <ul className="mt-1 flex flex-col">
                  {visiblePlans.map((plan) => {
                    const active = selected?.id === plan.id;
                    const progress = planProgress(plan);
                    return (
                      <li key={plan.id} className="border-t border-ink/8 first:border-t-0">
                        <div
                          className={
                            active
                              ? "flex items-start gap-2.5 rounded-[12px] bg-white/70 px-2 py-2.5"
                              : "flex items-start gap-2.5 rounded-[12px] px-2 py-2.5 transition hover:bg-white/40"
                          }
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(plan.id)}
                            aria-current={active ? "true" : undefined}
                            className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                          >
                            <span
                              className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-[#1b1220]"
                              style={{
                                backgroundColor:
                                  studentsById.get(plan.studentId ?? "")?.color ?? "#c9b6f2",
                              }}
                              aria-hidden="true"
                            >
                              {initials(plan.studentName)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="truncate text-[13.5px] font-semibold text-ink">
                                  {plan.studentName}
                                </span>
                                {!plan.studentId && (
                                  <StatusPill tone="neutral" className="h-[18px] px-1.5 text-[10px]">
                                    Prospect
                                  </StatusPill>
                                )}
                              </span>
                              <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-ink/60 tabular">
                                <span
                                  className="size-2 rounded-full"
                                  style={{ backgroundColor: CEFR_META[plan.startLevel].bg }}
                                  aria-hidden="true"
                                />
                                {plan.startLevel}
                                <ArrowRight className="size-3 text-ink/35" aria-hidden="true" />
                                <span
                                  className="size-2 rounded-full"
                                  style={{ backgroundColor: CEFR_META[plan.targetLevel].bg }}
                                  aria-hidden="true"
                                />
                                {plan.targetLevel}
                                <span className="ml-1 text-ink/45">
                                  {plan.totalWeeks}w · {fmtHours(plan.weeklyHours)}/wk
                                </span>
                              </span>
                            </span>
                            <ProgressRing
                              value={progress}
                              color={PILL_TONE_HEX.brand}
                              size={30}
                              stroke={3}
                              label={`${plan.studentName} plan ${progress}% complete`}
                            />
                          </button>
                          <IconButton
                            label={`Delete plan for ${plan.studentName}`}
                            className="size-7"
                            onClick={() => setPendingDelete(plan)}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </IconButton>
                        </div>
                        <div className="px-2 pb-2.5 pl-[46px]">
                          <p className="text-[10.5px] text-muted">
                            {plan.source === "entrance-test" ? "Entrance test" : "Manual intake"} ·{" "}
                            {plan.totalHours} h · generated {fmtDaySmart(plan.generatedAt.slice(0, 10))}
                          </p>
                          <LinearBar
                            value={progress}
                            color={PILL_TONE_HEX.brand}
                            height={3}
                            className="mt-1.5"
                            label={`${plan.studentName} plan progress`}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </AnimatedContent>

          <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
            {selected ? (
              <PlanPreview
                plan={selected}
                studentColor={studentsById.get(selected.studentId ?? "")?.color}
                onToggleModule={(module) => toggleModule(selected, module)}
                onExport={() => exportMarkdown(selected)}
                onCopy={() => {
                  void copyMarkdown(selected);
                }}
              />
            ) : (
              <Card className="p-[18px]">
                <p className="text-sm text-muted">
                  Pick a plan on the left to preview its modules, outcomes and export options.
                </p>
              </Card>
            )}
          </AnimatedContent>
        </div>
      )}

      <IntakeModal
        open={intakeOpen}
        presetStudentId={intakeStudentId}
        onClose={closeIntake}
        onGenerated={handleGenerated}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete study plan?"
        description={
          pendingDelete
            ? `The plan for ${pendingDelete.studentName} will be deleted and unlinked from the student. Their progress stays as it is.`
            : ""
        }
        confirmLabel="Delete plan"
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deletePlan(pendingDelete.id);
          toast.notify("Plan deleted", pendingDelete.studentName);
          if (selectedId === pendingDelete.id) setSelectedId(null);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile                                                           */
/* ------------------------------------------------------------------ */

function StatTile({
  label,
  value,
  suffix,
  context,
  icon,
  tint,
}: {
  label: string;
  value: number;
  suffix?: string;
  context: string;
  icon: React.ReactNode;
  tint: string;
}) {
  return (
    <Card className="flex h-full min-h-[132px] flex-col p-[18px] transition-transform duration-300 hover:-translate-y-[2px]">
      <div className="flex items-center gap-2.5">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-[14px] text-white"
          style={{ backgroundColor: tint }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <p className="text-[13px] leading-none text-ink/70">{label}</p>
      </div>
      <p className="mt-3 text-[26px] leading-none font-bold tracking-[-0.01em] tabular">
        {value}
        {suffix && <span className="ml-0.5 text-[14px] font-medium text-ink/45">{suffix}</span>}
      </p>
      <p className="mt-auto pt-2 text-[11px] text-muted">{context}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Plan preview                                                        */
/* ------------------------------------------------------------------ */

function PlanPreview({
  plan,
  studentColor,
  onToggleModule,
  onExport,
  onCopy,
}: {
  plan: StudyPlan;
  studentColor?: string;
  onToggleModule: (module: PlanModule) => void;
  onExport: () => void;
  onCopy: () => void;
}) {
  const progress = planProgress(plan);
  const sourceMeta =
    plan.source === "entrance-test"
      ? { label: "Entrance test", tone: "brand" as const }
      : { label: "Manual intake", tone: "neutral" as const };

  return (
    <Card className="flex h-full flex-col p-[18px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold text-[#1b1220]"
            style={{ backgroundColor: studentColor ?? "#c9b6f2" }}
            aria-hidden="true"
          >
            {initials(plan.studentName)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-[17px] leading-tight font-semibold">{plan.studentName}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink/60 tabular">
              {plan.startLevel}
              <ArrowRight className="size-3 text-ink/35" aria-hidden="true" />
              {plan.targetLevel}
              <span className="text-ink/35">·</span>
              {CEFR_META[plan.targetLevel].name}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill tone={sourceMeta.tone}>{sourceMeta.label}</StatusPill>
          <StatusPill tone="neutral">{plan.weeklyHours} h/week</StatusPill>
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-ink/75">{plan.summary}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="pill-white h-[28px] gap-1.5 px-2.5 text-[11.5px] tabular">
          {plan.totalWeeks} weeks
        </span>
        <span className="pill-white h-[28px] gap-1.5 px-2.5 text-[11.5px] tabular">
          {plan.totalHours} guided hours
        </span>
        <span className="pill-white h-[28px] gap-1.5 px-2.5 text-[11.5px] tabular">
          {plan.modules.length} modules
        </span>
        <span className="pill-white h-[28px] gap-1.5 px-2.5 text-[11.5px] tabular">
          {planDoneCount(plan)}/{plan.modules.length} done
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onExport}>
          <FileDown className="size-4" aria-hidden="true" />
          Export markdown
        </Button>
        <Button variant="secondary" size="sm" onClick={onCopy}>
          <ClipboardCopy className="size-4" aria-hidden="true" />
          Copy markdown
        </Button>
        {plan.studentId && (
          <Link
            to={`/students/${plan.studentId}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink/70 transition hover:bg-white/60 hover:text-brand"
          >
            Open student
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2.5 rounded-[12px] bg-white/50 px-3 py-2">
        <ProgressRing value={progress} color={PILL_TONE_HEX.brand} size={34} stroke={3.4} />
        <div className="min-w-0 flex-1">
          <LinearBar
            value={progress}
            color={PILL_TONE_HEX.brand}
            height={4}
            label={`${plan.studentName} plan progress`}
          />
          <p className="mt-1 text-[11px] text-muted">
            {planDoneCount(plan)} of {plan.modules.length} modules done · progress syncs to the
            student record
          </p>
        </div>
      </div>

      {(plan.weakPoints.length > 0 || plan.strongPoints.length > 0) && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {plan.weakPoints.length > 0 && (
            <div className="rounded-[12px] border border-ink/8 bg-white/40 p-2.5">
              <p className="eyebrow">Priority gaps</p>
              <ul className="mt-1 flex flex-col gap-1">
                {plan.weakPoints.slice(0, 3).map((w) => (
                  <li key={w} className="flex gap-1.5 text-[11.5px] leading-snug text-ink/70">
                    <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-danger" aria-hidden="true" />
                    <span className="min-w-0">{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {plan.strongPoints.length > 0 && (
            <div className="rounded-[12px] border border-ink/8 bg-white/40 p-2.5">
              <p className="eyebrow">Strengths</p>
              <ul className="mt-1 flex flex-col gap-1">
                {plan.strongPoints.slice(0, 3).map((s) => (
                  <li key={s} className="flex gap-1.5 text-[11.5px] leading-snug text-ink/70">
                    <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-ok" aria-hidden="true" />
                    <span className="min-w-0">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 border-t border-ink/10 pt-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="section-title">Modules</h4>
          <span className="text-[11px] text-muted tabular">
            {plan.totalWeeks} weeks · {plan.totalHours} h
          </span>
        </div>
        <ol className="relative mt-3 flex flex-col">
          {plan.modules.map((module, index) => {
            const meta = PLAN_MODULE_STATUS_META[module.status];
            const done = module.status === "done";
            const current = module.status === "current";
            const color = done ? PILL_TONE_HEX.ok : current ? PILL_TONE_HEX.brand : "#b9aca4";
            return (
              <li key={module.id} className="relative flex gap-3 pb-4 last:pb-0">
                {index < plan.modules.length - 1 && (
                  <span
                    className="absolute top-7 left-[13px] h-[calc(100%-1.75rem)] w-px"
                    style={{ backgroundColor: done ? "#1a932e40" : "#06060614" }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold"
                  style={
                    done || current
                      ? { backgroundColor: color, color: "#fff" }
                      : { backgroundColor: "#ffffff", color: "#797979", boxShadow: "inset 0 0 0 1px #06060620" }
                  }
                  aria-hidden="true"
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
                </span>
                <div className="min-w-0 flex-1 pb-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-[13.5px] font-semibold text-ink">{module.title}</p>
                    <StatusPill tone={meta.tone} className="h-[18px] px-1.5 text-[10px]">
                      {meta.label}
                    </StatusPill>
                    <span className="text-[11px] text-muted tabular">
                      {module.weeks} week{module.weeks === 1 ? "" : "s"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] leading-snug text-ink/65">{module.focus}</p>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {module.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="flex gap-1.5 text-[11.5px] leading-snug text-ink/55"
                      >
                        <span
                          className="mt-[6px] size-1 shrink-0 rounded-full bg-ink/30"
                          aria-hidden="true"
                        />
                        <span className="min-w-0">{outcome}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-1.5 h-7 px-2 text-[11.5px]"
                    onClick={() => onToggleModule(module)}
                  >
                    {done ? "Reopen" : "Mark done"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Intake modal                                                        */
/* ------------------------------------------------------------------ */

function IntakeModal({
  open,
  presetStudentId,
  onClose,
  onGenerated,
}: {
  open: boolean;
  presetStudentId: string;
  onClose: () => void;
  onGenerated: (plan: StudyPlan) => void;
}) {
  const { state } = useStore();
  const [studentId, setStudentId] = useState("");
  const [prospectName, setProspectName] = useState("");
  const [startLevel, setStartLevel] = useState<CEFRLevel>("A2");
  const [weeklyHours, setWeeklyHours] = useState(3);
  const [weakPoints, setWeakPoints] = useState("");
  const [strongPoints, setStrongPoints] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const student = state.students.find((s) => s.id === studentId);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const preset = state.students.find((s) => s.id === presetStudentId);
    setStudentId(preset ? preset.id : "");
    setProspectName("");
    setStartLevel(preset?.currentLevel ?? "A2");
    setWeeklyHours(preset?.weeklyHours ?? 3);
    setWeakPoints(preset?.weakPoints.join("\n") ?? "");
    setStrongPoints(preset?.strongPoints.join("\n") ?? "");
    setNotes(preset?.notes ?? "");
    // Intentionally only re-run when the modal opens or the preset changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, presetStudentId]);

  const onChooseStudent = (id: string) => {
    setStudentId(id);
    const s = state.students.find((x) => x.id === id);
    if (!s) return;
    setStartLevel(s.currentLevel);
    setWeeklyHours(s.weeklyHours);
    setWeakPoints(s.weakPoints.join("\n"));
    setStrongPoints(s.strongPoints.join("\n"));
  };

  const preview = useMemo(() => {
    const name = student?.name ?? prospectName.trim() ?? "";
    return generatePlan({
      studentName: name || "This student",
      studentId: student?.id,
      startLevel,
      weeklyHours,
      weakPoints: parseListInput(weakPoints),
      strongPoints: parseListInput(strongPoints),
      notes,
      source: student ? "entrance-test" : "manual",
    });
  }, [student, prospectName, startLevel, weeklyHours, weakPoints, strongPoints, notes]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!student && prospectName.trim().length === 0) {
      setError("Pick a student or type the prospect's name.");
      return;
    }
    setError(null);
    const plan = generatePlan({
      studentName: student?.name ?? prospectName.trim(),
      studentId: student?.id,
      startLevel,
      weeklyHours,
      weakPoints: parseListInput(weakPoints),
      strongPoints: parseListInput(strongPoints),
      notes,
      source: student ? "entrance-test" : "manual",
    });
    onGenerated(student ? syncPlanProgress(plan, 0) : plan);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New study plan"
      description="Turn an entrance test into a CEFR pathway — modules, outcomes and hours are generated from the intake."
      size="lg"
      footer={
        <>
          <span className="mr-auto hidden text-[11.5px] text-muted sm:block">
            Path {startLevel} → {targetLevelFor(startLevel)} · ~{preview.totalWeeks} weeks ·{" "}
            {preview.totalHours} h
          </span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" type="submit" form="intake-form">
            Generate plan
          </Button>
        </>
      }
    >
      <form id="intake-form" onSubmit={submit} className="grid gap-3.5 sm:grid-cols-2">
        <FormField
          label="Student"
          htmlFor="intake-student"
          hint={student ? "Fills level, weekly hours and test notes." : "Leave empty for a prospect enquiry."}
        >
          <select
            id="intake-student"
            className="field"
            value={studentId}
            data-autofocus
            onChange={(e) => onChooseStudent(e.target.value)}
          >
            <option value="">Prospect (new student)</option>
            {state.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.currentLevel}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label={student ? "Student name" : "Prospect name"}
          htmlFor="intake-prospect"
          required={!student}
          error={!student && error ? error : undefined}
        >
          <input
            id="intake-prospect"
            className="field"
            value={student ? student.name : prospectName}
            readOnly={Boolean(student)}
            aria-invalid={!student && error ? "true" : undefined}
            placeholder="e.g. Yasmine Adel"
            onChange={(e) => setProspectName(e.target.value)}
          />
        </FormField>

        <FormField label="Start level" htmlFor="intake-level" hint="Where the entrance test placed them.">
          <select
            id="intake-level"
            className="field"
            value={startLevel}
            onChange={(e) => setStartLevel(e.target.value as CEFRLevel)}
          >
            {CEFR_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level} · {CEFR_META[level].name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Weekly hours"
          htmlFor="intake-hours"
          hint="1–20 hours of guided study per week."
        >
          <input
            id="intake-hours"
            type="number"
            min={1}
            max={20}
            step={0.5}
            className="field"
            value={weeklyHours}
            onChange={(e) =>
              setWeeklyHours(Math.min(20, Math.max(1, Number(e.target.value) || 1)))
            }
          />
        </FormField>

        <FormField
          label="Weak points"
          htmlFor="intake-weak"
          hint="One per line or comma separated."
          className="sm:col-span-2"
        >
          <textarea
            id="intake-weak"
            className="field"
            rows={2}
            value={weakPoints}
            placeholder="Articles, fast listening, past tenses…"
            onChange={(e) => setWeakPoints(e.target.value)}
          />
        </FormField>

        <FormField
          label="Strong points"
          htmlFor="intake-strong"
          hint="What to lean on while closing the gaps."
          className="sm:col-span-2"
        >
          <textarea
            id="intake-strong"
            className="field"
            rows={2}
            value={strongPoints}
            placeholder="Fluency in small talk, good pronunciation…"
            onChange={(e) => setStrongPoints(e.target.value)}
          />
        </FormField>

        <FormField
          label="Entrance-test notes"
          htmlFor="intake-notes"
          hint="Anything the tutor should remember about this intake."
          className="sm:col-span-2"
        >
          <textarea
            id="intake-notes"
            className="field"
            rows={2}
            value={notes}
            placeholder="Tested 18 Dec — timed writing was rushed, speaking was strong."
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>

        <p className="sm:col-span-2 rounded-[12px] bg-white/60 px-3 py-2 text-[12px] text-ink/70 tabular">
          {student ? (
            <>
              Path {startLevel} → {preview.targetLevel} · ~{preview.totalWeeks} weeks ·{" "}
              {preview.totalHours} h · links to {student.name}
            </>
          ) : (
            <>
              Path {startLevel} → {preview.targetLevel} · ~{preview.totalWeeks} weeks ·{" "}
              {preview.totalHours} h · standalone prospect plan
            </>
          )}
        </p>

        <div className="sm:col-span-2 flex items-center gap-2 text-[11px] text-muted">
          <Download className="size-3.5" aria-hidden="true" />
          The plan can be exported as markdown once it is generated.
        </div>
      </form>
    </Modal>
  );
}
