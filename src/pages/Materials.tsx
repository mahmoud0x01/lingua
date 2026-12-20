import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ClipboardCheck,
  ExternalLink,
  FileText,
  Gamepad2,
  GraduationCap,
  Headphones,
  LibraryBig,
  Newspaper,
  Pencil,
  PencilRuler,
  Plus,
  Presentation,
  Search,
  Trash2,
  TriangleAlert,
  Video,
} from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormField,
  IconButton,
  IconTile,
  ProgressRing,
  StatusPill,
  buttonClass,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { MATERIAL_STATUS_META, CEFR_META, PILL_TONE_HEX } from "@/lib/labels";
import { lessonFor } from "@/lib/curriculum";
import { ExportButtons } from "@/components/curriculum/ExportButtons";
import { LessonSheet } from "@/components/curriculum/LessonSheet";
import {
  daysBetween,
  fmtDaySmart,
  parseLocalDate,
  toISODate,
} from "@/lib/format";
import type { CEFRLevel, Material, MaterialInput, MaterialStatus, MaterialType } from "@/types";
import { CEFR_LEVELS, MATERIAL_STATUSES, MATERIAL_TYPES } from "@/types";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const TYPE_ICON: Record<MaterialType, ReactNode> = {
  Worksheet: <FileText className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Slides: <Presentation className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Audio: <Headphones className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Video: <Video className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Article: <Newspaper className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Exercise: <PencilRuler className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Test: <ClipboardCheck className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
  Game: <Gamepad2 className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />,
};

const STATUS_TINT: Record<MaterialStatus, string> = {
  todo: "#ee201c",
  in_progress: "#e65f2b",
  ready: "#1a932e",
};

const BOARD_COLUMNS: MaterialStatus[] = ["todo", "in_progress", "ready"];

const NEXT_STEP: Record<MaterialStatus, string> = {
  todo: "Start prep",
  in_progress: "Mark ready",
  ready: "Reopen",
};

type SortKey = "due" | "student" | "status";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function Materials() {
  const { state, addMaterial, updateMaterial, deleteMaterial, cycleMaterialStatus } = useStore();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState("");
  const [studentFilter, setStudentFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("due");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Material | null>(null);
  const [presetStudentId, setPresetStudentId] = useState("");

  const today = useMemo(() => new Date(), []);
  const todayISO = toISODate(today);

  const studentsById = useMemo(
    () => new Map(state.students.map((s) => [s.id, s])),
    [state.students],
  );

  /* --- URL contract ------------------------------------------------ */
  const wantsNew = searchParams.get("new") === "1";
  const urlStudentId = searchParams.get("studentId") ?? "";

  const levelParam = searchParams.get("level");
  const levelFilter: CEFRLevel | null = CEFR_LEVELS.includes(levelParam as CEFRLevel)
    ? (levelParam as CEFRLevel)
    : null;
  const levelLesson = levelFilter ? lessonFor(levelFilter) : null;

  const clearLevel = () => {
    if (!searchParams.has("level")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("level");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!wantsNew) return;
    setPresetStudentId(urlStudentId);
    setEditing(null);
    setFormOpen(true);
  }, [wantsNew, urlStudentId]);

  const clearUrlParams = () => {
    if (!searchParams.has("new") && !searchParams.has("studentId")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("new");
    next.delete("studentId");
    setSearchParams(next, { replace: true });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    clearUrlParams();
  };

  const openCreate = () => {
    setEditing(null);
    setPresetStudentId("");
    setFormOpen(true);
  };

  const openEdit = (material: Material) => {
    setEditing(material);
    setPresetStudentId(material.studentId);
    setFormOpen(true);
  };

  /* --- Derived data ------------------------------------------------ */
  const isOverdue = (m: Material) => m.status !== "ready" && m.dueDate < todayISO;

  const counts = useMemo(() => {
    const base = {
      ready: 0,
      in_progress: 0,
      todo: 0,
      overdue: 0,
    };
    for (const m of state.materials) {
      base[m.status] += 1;
      if (m.status !== "ready" && m.dueDate < todayISO) base.overdue += 1;
    }
    return base;
  }, [state.materials, todayISO]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = state.materials.filter((m) => {
      if (studentFilter !== "all" && m.studentId !== studentFilter) return false;
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!needle) return true;
      const student = studentsById.get(m.studentId);
      const haystack = [m.title, student?.name ?? "", m.notes ?? "", m.type].join(" ").toLowerCase();
      return haystack.includes(needle);
    });
    const sorted = [...rows];
    sorted.sort((a, b) => {
      if (sort === "student") {
        const sa = studentsById.get(a.studentId)?.name ?? "";
        const sb = studentsById.get(b.studentId)?.name ?? "";
        return sa.localeCompare(sb) || a.dueDate.localeCompare(b.dueDate);
      }
      if (sort === "status") {
        return (
          MATERIAL_STATUSES.indexOf(a.status) - MATERIAL_STATUSES.indexOf(b.status) ||
          a.dueDate.localeCompare(b.dueDate)
        );
      }
      return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title);
    });
    return sorted;
  }, [state.materials, studentsById, query, studentFilter, typeFilter, statusFilter, sort]);

  const grouped = useMemo(() => {
    const map = new Map<MaterialStatus, Material[]>();
    for (const col of BOARD_COLUMNS) map.set(col, []);
    for (const m of filtered) map.get(m.status)?.push(m);
    return map;
  }, [filtered]);

  const filtersActive =
    query.trim() !== "" ||
    studentFilter !== "all" ||
    typeFilter !== "all" ||
    statusFilter !== "all";

  /* --- Actions ----------------------------------------------------- */
  const advance = (material: Material) => {
    cycleMaterialStatus(material.id);
    const nextStatus: MaterialStatus =
      material.status === "todo" ? "in_progress" : material.status === "in_progress" ? "ready" : "todo";
    toast.notify(
      nextStatus === "ready" ? "Material ready" : nextStatus === "in_progress" ? "Prep started" : "Material reopened",
      `${material.title} · ${MATERIAL_STATUS_META[nextStatus].label}`,
    );
  };

  const handleSave = (input: MaterialInput, id?: string) => {
    if (id) {
      updateMaterial(id, input);
      toast.notify("Material updated", `${input.title} · ${studentsById.get(input.studentId)?.name ?? "Student"}`);
    } else {
      addMaterial(input);
      toast.notify("Material added", `${input.title} · due ${fmtDaySmart(input.dueDate, today)}`);
    }
    closeForm();
  };

  const studentOptions = state.students.map((s) => ({ value: s.id, label: s.name }));

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[68ch]">
            <h2 className="card-title">Materials</h2>
            <p className="mt-1.5 text-sm text-muted">
              Prep list per student — what still needs making before the next lesson.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="brand" size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Add material
            </Button>
          </div>
        </div>
      </AnimatedContent>

      {levelFilter && levelLesson && (
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.03}>
          <Card className="flex flex-col gap-2 p-[18px]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-[12px] text-[12px] font-bold"
                  style={{ backgroundColor: CEFR_META[levelFilter].bg, color: CEFR_META[levelFilter].ink }}
                  aria-hidden="true"
                >
                  {levelFilter}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-ink/60">
                    Trial lesson · {levelFilter} · {levelLesson.durationMin} minutes
                  </p>
                  <h3 className="mt-0.5 flex items-center gap-1.5 text-[15px] font-semibold text-ink">
                    <GraduationCap className="size-4 text-ink/45" aria-hidden="true" />
                    {levelLesson.title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{levelLesson.promise}</p>
                  <p className="mt-1 text-[11px] text-ink/45 tabular">
                    {levelLesson.durationMin} min · {levelLesson.vocab.length} words ·{" "}
                    {levelLesson.exercises.length} exercises
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <Button variant="ghost" size="sm" onClick={clearLevel}>
                  Clear level
                </Button>
                <ExportButtons level={levelFilter} />
                {/* The sheet below is the tutor's copy of the same trial lesson;
                    ghost keeps it secondary to the export controls. */}
                <Link
                  to={`/trial/${levelFilter}`}
                  title="the tutor's own sheet for this trial"
                  className={buttonClass("ghost", "sm")}
                >
                  Open tutor playbook
                </Link>
              </div>
            </div>
          </Card>
        </AnimatedContent>
      )}

      {/* The banner above is a summary; this is the lesson itself, so the
          materials page can be taught from directly rather than only exported. */}
      {levelFilter && levelLesson && (
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <LessonSheet lesson={levelLesson} level={levelFilter} />
        </AnimatedContent>
      )}

      <section aria-label="Material status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile
            label="Ready"
            value={counts.ready}
            total={state.materials.length}
            tone="ok"
            context="Packed and ready to teach"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile
            label="In progress"
            value={counts.in_progress}
            total={state.materials.length}
            tone="brand"
            context="Half-built — needs a final pass"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile
            label="To prepare"
            value={counts.todo}
            total={state.materials.length}
            tone="danger"
            context="Not started yet"
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="Overdue"
            value={counts.overdue}
            total={state.materials.length}
            tone="danger"
            context="Past the due date and not ready"
          />
        </AnimatedContent>
      </section>

      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
        <Card className="p-[14px]">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 basis-[220px]">
              <span className="sr-only">Search materials</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, student or notes"
                className="field h-[34px] pl-9"
              />
            </label>
            <select
              className="field h-[34px] w-auto min-w-[140px]"
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              aria-label="Filter by student"
            >
              <option value="all">All students</option>
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              className="field h-[34px] w-auto min-w-[128px]"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by type"
            >
              <option value="all">All types</option>
              {MATERIAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              className="field h-[34px] w-auto min-w-[132px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">Any status</option>
              {MATERIAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {MATERIAL_STATUS_META[s].label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink/60">
              <span className="sr-only sm:not-sr-only">Sort</span>
              <select
                className="field h-[34px] w-auto min-w-[150px]"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort materials"
              >
                <option value="due">Due soonest</option>
                <option value="student">Student</option>
                <option value="status">Status</option>
              </select>
            </label>
            {filtersActive && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setStudentFilter("all");
                  setTypeFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </Card>
      </AnimatedContent>

      {state.materials.length === 0 ? (
        <EmptyState
          icon={<LibraryBig className="size-5" aria-hidden="true" />}
          title="No materials yet"
          description="Add the first worksheet, slide deck or audio so every lesson starts prepared."
          action={
            <Button variant="brand" size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Add material
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="size-5" aria-hidden="true" />}
          title="Nothing matches these filters"
          description="Try a different student, type or status — or clear the filters to see the whole prep list."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setStudentFilter("all");
                setTypeFilter("all");
                setStatusFilter("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop board */}
          <div className="hidden items-start gap-4 lg:grid lg:grid-cols-3">
            {BOARD_COLUMNS.map((status, index) => (
              <AnimatedContent
                key={status}
                trigger="mount"
                distance={18}
                duration={0.5}
                delay={0.04 * index}
              >
                <BoardColumn
                  status={status}
                  items={grouped.get(status) ?? []}
                  today={today}
                  onAdvance={advance}
                  onEdit={openEdit}
                  onDelete={setPendingDelete}
                  studentsById={studentsById}
                />
              </AnimatedContent>
            ))}
          </div>

          {/* Mobile stacked groups */}
          <div className="flex flex-col gap-4 lg:hidden">
            {BOARD_COLUMNS.map((status) => {
              const items = grouped.get(status) ?? [];
              return (
                <Card key={status} className="p-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: PILL_TONE_HEX[MATERIAL_STATUS_META[status].tone] }}
                        aria-hidden="true"
                      />
                      <h3 className="text-[15px] font-semibold">{MATERIAL_STATUS_META[status].label}</h3>
                    </span>
                    <span className="text-[12px] text-muted tabular">{items.length}</span>
                  </div>
                  {items.length === 0 ? (
                    <p className="mt-2 text-[12.5px] text-muted">
                      Nothing {MATERIAL_STATUS_META[status].label.toLowerCase()} here.
                    </p>
                  ) : (
                    <ul className="mt-2 flex flex-col">
                      {items.map((material) => (
                        <li key={material.id} className="border-t border-ink/8 py-2.5 first:border-t-0">
                          <MaterialCard
                            material={material}
                            today={today}
                            overdue={isOverdue(material)}
                            studentName={studentsById.get(material.studentId)?.name ?? "Student"}
                            studentColor={studentsById.get(material.studentId)?.color}
                            onAdvance={() => advance(material)}
                            onEdit={() => openEdit(material)}
                            onDelete={() => setPendingDelete(material)}
                            compact
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      <MaterialFormModal
        open={formOpen}
        editing={editing}
        presetStudentId={presetStudentId}
        studentOptions={studentOptions}
        onClose={closeForm}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete material?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be removed from the prep list for ${studentsById.get(pendingDelete.studentId)?.name ?? "this student"}. This can't be undone.`
            : ""
        }
        confirmLabel="Delete material"
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteMaterial(pendingDelete.id);
          toast.notify("Material deleted", pendingDelete.title);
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
  total,
  tone,
  context,
}: {
  label: string;
  value: number;
  total: number;
  tone: "ok" | "brand" | "danger";
  context: string;
}) {
  const color = PILL_TONE_HEX[tone];
  return (
    <Card className="flex h-full min-h-[132px] flex-col p-[18px] transition-transform duration-300 hover:-translate-y-[2px]">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
        <p className="text-[13px] leading-none text-ink/70">{label}</p>
      </div>
      <p className="mt-3 text-[26px] leading-none font-bold tracking-[-0.01em] tabular">
        {value}
        <span className="ml-1 text-[14px] font-medium text-ink/45">/{total}</span>
      </p>
      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
          <div
            className="h-full rounded-full"
            style={{ width: `${total === 0 ? 0 : Math.round((value / total) * 100)}%`, backgroundColor: color }}
          />
        </div>
      </div>
      <p className="mt-auto pt-2 text-[11px] text-muted">{context}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Board column                                                        */
/* ------------------------------------------------------------------ */

function BoardColumn({
  status,
  items,
  today,
  onAdvance,
  onEdit,
  onDelete,
  studentsById,
}: {
  status: MaterialStatus;
  items: Material[];
  today: Date;
  onAdvance: (material: Material) => void;
  onEdit: (material: Material) => void;
  onDelete: (material: Material) => void;
  studentsById: Map<string, { name: string; color: string }>;
}) {
  const meta = MATERIAL_STATUS_META[status];
  const color = PILL_TONE_HEX[meta.tone];
  return (
    <Card className="flex h-full flex-col p-[14px]">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
          <h3 className="truncate text-[15px] font-semibold">{meta.label}</h3>
          <span
            className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[17px] px-1 text-[10px] font-semibold tabular"
            style={{ backgroundColor: `${color}1f`, color }}
          >
            {items.length}
          </span>
        </span>
      </div>
      <div className="mt-2 border-t border-ink/10" />
      {items.length === 0 ? (
        <p className="px-1 py-6 text-[12.5px] text-muted">
          {status === "todo"
            ? "Nothing waiting — every lesson has a plan."
            : status === "in_progress"
              ? "No prep in flight right now."
              : "Nothing marked ready yet."}
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {items.map((material) => (
            <li key={material.id}>
              <MaterialCard
                material={material}
                today={today}
                overdue={material.status !== "ready" && material.dueDate < toISODate(today)}
                studentName={studentsById.get(material.studentId)?.name ?? "Student"}
                studentColor={studentsById.get(material.studentId)?.color}
                onAdvance={() => onAdvance(material)}
                onEdit={() => onEdit(material)}
                onDelete={() => onDelete(material)}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Material card                                                       */
/* ------------------------------------------------------------------ */

function dueLine(material: Material, today: Date): { text: string; overdue: boolean } {
  const diff = daysBetween(today, parseLocalDate(material.dueDate));
  const overdue = material.status !== "ready" && diff < 0;
  if (diff === 0) return { text: "Due today", overdue: false };
  if (overdue) {
    const days = Math.abs(diff);
    return { text: `Overdue by ${days} day${days === 1 ? "" : "s"}`, overdue: true };
  }
  return { text: fmtDaySmart(material.dueDate, today), overdue: false };
}

function MaterialCard({
  material,
  today,
  overdue,
  studentName,
  studentColor,
  onAdvance,
  onEdit,
  onDelete,
  compact = false,
}: {
  material: Material;
  today: Date;
  overdue: boolean;
  studentName: string;
  studentColor?: string;
  onAdvance: () => void;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}) {
  const due = dueLine(material, today);
  const isOverdue = overdue || due.overdue;
  const meta = MATERIAL_STATUS_META[material.status];

  return (
    <div
      className={
        compact
          ? "flex flex-col gap-2"
          : "group flex flex-col gap-2.5 rounded-[12px] border border-white/50 bg-white/55 p-3 transition hover:-translate-y-[1px] hover:bg-white/75"
      }
    >
      <div className="flex items-start gap-2.5">
        <IconTile color={STATUS_TINT[material.status]} size="sm" className="!size-8 !rounded-[12px]">
          {TYPE_ICON[material.type]}
        </IconTile>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] leading-snug font-semibold text-ink">{material.title}</p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11.5px] text-ink/60">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: studentColor ?? "#d398e7" }}
              aria-hidden="true"
            />
            <span className="truncate">{studentName}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{material.type}</span>
          </p>
        </div>
        {!compact && <StatusPill tone={meta.tone}>{meta.label}</StatusPill>}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={
            isOverdue
              ? "inline-flex items-center gap-1 text-[11.5px] font-semibold text-danger tabular"
              : "text-[11.5px] text-ink/60 tabular"
          }
        >
          {isOverdue && <TriangleAlert className="size-3" aria-hidden="true" />}
          {due.text}
        </span>
        {material.link && (
          <a
            href={material.link}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-info hover:underline"
          >
            Open link
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        )}
      </div>

      {material.notes && (
        <p className="line-clamp-2 text-[11.5px] leading-snug text-ink/55">{material.notes}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="outline" size="sm" className="h-8 px-3 text-[12px]" onClick={onAdvance}>
          {NEXT_STEP[material.status]}
        </Button>
        <IconButton label={`Edit ${material.title}`} onClick={onEdit} className="size-8">
          <Pencil className="size-3.5" aria-hidden="true" />
        </IconButton>
        <IconButton label={`Delete ${material.title}`} onClick={onDelete} className="size-8">
          <Trash2 className="size-3.5" aria-hidden="true" />
        </IconButton>
        {!compact && (
          <span className="ml-auto">
            <ProgressRing
              value={material.status === "ready" ? 100 : material.status === "in_progress" ? 50 : 0}
              color={PILL_TONE_HEX[meta.tone]}
              size={26}
              stroke={3}
              label={`${meta.label}: ${material.title}`}
            />
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit modal                                                 */
/* ------------------------------------------------------------------ */

function MaterialFormModal({
  open,
  editing,
  presetStudentId,
  studentOptions,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Material | null;
  presetStudentId: string;
  studentOptions: { value: string; label: string }[];
  onClose: () => void;
  onSave: (input: MaterialInput, id?: string) => void;
}) {
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MaterialType>("Worksheet");
  const [status, setStatus] = useState<MaterialStatus>("todo");
  const [dueDate, setDueDate] = useState(toISODate(new Date()));
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<{ student?: string; title?: string }>({});
  const firstStudentId = studentOptions[0]?.value ?? "";

  useEffect(() => {
    if (!open) return;
    setError({});
    if (editing) {
      setStudentId(editing.studentId);
      setTitle(editing.title);
      setType(editing.type);
      setStatus(editing.status);
      setDueDate(editing.dueDate);
      setLink(editing.link ?? "");
      setNotes(editing.notes ?? "");
      return;
    }
    setStudentId(presetStudentId || firstStudentId);
    setTitle("");
    setType("Worksheet");
    setStatus("todo");
    setDueDate(toISODate(new Date()));
    setLink("");
    setNotes("");
  }, [open, editing, presetStudentId, firstStudentId]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: { student?: string; title?: string } = {};
    if (!studentId) next.student = "Pick the student this prep is for.";
    if (!title.trim()) next.title = "Give the material a title.";
    setError(next);
    if (Object.keys(next).length > 0) return;

    onSave(
      {
        studentId,
        title: title.trim(),
        type,
        status,
        dueDate,
        link: link.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      editing?.id,
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit material" : "Add material"}
      description={
        editing
          ? "Adjust the prep item — status changes sync straight to the board."
          : "What does this student need before the next lesson?"
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" form="material-form" type="submit">
            {editing ? "Save changes" : "Add material"}
          </Button>
        </>
      }
    >
      <form id="material-form" onSubmit={submit} className="flex flex-col gap-3.5">
        <FormField label="Student" htmlFor="material-student" required error={error.student}>
          <select
            id="material-student"
            className="field"
            value={studentId}
            data-autofocus
            aria-invalid={error.student ? "true" : undefined}
            onChange={(e) => setStudentId(e.target.value)}
          >
            <option value="">Choose a student…</option>
            {studentOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Title" htmlFor="material-title" required error={error.title}>
          <input
            id="material-title"
            className="field"
            value={title}
            placeholder="e.g. Past simple — speaking drill"
            aria-invalid={error.title ? "true" : undefined}
            onChange={(e) => setTitle(e.target.value)}
          />
        </FormField>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField label="Type" htmlFor="material-type">
            <select
              id="material-type"
              className="field"
              value={type}
              onChange={(e) => setType(e.target.value as MaterialType)}
            >
              {MATERIAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Status" htmlFor="material-status">
            <select
              id="material-status"
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as MaterialStatus)}
            >
              {MATERIAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {MATERIAL_STATUS_META[s].label}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Due date" htmlFor="material-due" hint="The lesson it has to be ready for.">
          <input
            id="material-due"
            type="date"
            className="field"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </FormField>

        <FormField label="Link" htmlFor="material-link" hint="Worksheet, deck or drive folder (optional).">
          <input
            id="material-link"
            type="url"
            className="field"
            value={link}
            placeholder="https://…"
            onChange={(e) => setLink(e.target.value)}
          />
        </FormField>

        <FormField label="Notes" htmlFor="material-notes">
          <textarea
            id="material-notes"
            className="field"
            rows={3}
            value={notes}
            placeholder="What to include, level notes, page numbers…"
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>
      </form>
    </Modal>
  );
}

