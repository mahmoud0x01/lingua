import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ClipboardCheck, Trash2 } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  LinearBar,
  StatusPill,
} from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { CEFR_META } from "@/lib/labels";
import { fmtDateTime } from "@/lib/format";
import { confidenceLabel } from "@/lib/exam/scorer";
import { EXAM_SECTION_LABEL_EN } from "@/lib/exam/types";
import type { ExamResult } from "@/lib/exam/types";

/**
 * Every entrance test the studio has graded.
 *
 * The candidate sits the paper at `/exam`; this is where the tutor reads the
 * outcome — level, band, and the sections that decided it.
 */
export function ExamResults() {
  const { state, deleteExamResult } = useStore();
  const [pending, setPending] = useState<ExamResult | null>(null);
  const results = useMemo(
    () => [...state.examResults].sort((a, b) => b.takenAt.localeCompare(a.takenAt)),
    [state.examResults],
  );

  return (
    <div className="flex flex-col gap-6">
      {/* The topbar already owns the h1, so the page heading is an h2. */}
      <AnimatedContent>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[68ch]">
            <h2 className="card-title leading-tight">Entrance tests</h2>
            <p className="mt-1.5 text-sm text-muted">
              Placement papers graded by rules, not a model — the same answers always produce the
              same level.
            </p>
          </div>
          <Link to="/exam" target="_blank" rel="noreferrer" className="shrink-0">
            <Button variant="primary">
              Open the test
              <ArrowUpRight className="size-4" aria-hidden />
            </Button>
          </Link>
        </div>
      </AnimatedContent>

      {results.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="size-5" aria-hidden />}
          title="No tests taken yet"
          description="Send a new student the entrance test and their level, section scores and notes will land here."
          action={
            <Link to="/exam" target="_blank" rel="noreferrer">
              <Button variant="secondary">
                Open the test
                <ArrowUpRight className="size-4" aria-hidden />
              </Button>
            </Link>
          }
        />
      ) : (
        <ol className="grid gap-3 xl:grid-cols-2">
          {results.map((result) => {
            const meta = CEFR_META[result.level];
            return (
              <li key={result.id}>
                <AnimatedContent>
                  <Card className="flex h-full flex-col gap-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold text-ink">{result.name}</p>
                        <p className="text-[12px] text-muted">{fmtDateTime(result.takenAt)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusPill tone="brand">
                          <span className="tabular">{result.level}</span>
                        </StatusPill>
                        <button
                          type="button"
                          onClick={() => setPending(result)}
                          aria-label={`Delete ${result.name}'s result`}
                          className="grid size-8 place-items-center rounded-full text-ink/40 transition hover:bg-[#ee201c1f] hover:text-danger"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
                      <span className="font-semibold text-ink/75">
                        Probably {result.level}
                      </span>
                      <span aria-hidden>·</span>
                      <span>
                        between {result.rangeLow} and {result.rangeHigh}
                      </span>
                      <span aria-hidden>·</span>
                      <span>{confidenceLabel(result.confidence)}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {result.sections.map((section) => (
                        <div key={section.id} className="grid grid-cols-[132px_minmax(0,1fr)_38px] items-center gap-2">
                          <span className="truncate text-[11.5px] font-medium text-ink/70" title={EXAM_SECTION_LABEL_EN[section.id] ?? section.label}>
                            {EXAM_SECTION_LABEL_EN[section.id] ?? section.label}
                          </span>
                          <LinearBar value={section.pct} height={4} color={meta.bg} />
                          <span className="tabular text-right text-[11px] font-semibold text-muted">
                            {section.pct}%
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="mt-auto text-[11.5px] text-muted">
                      {result.overallPct}% overall · {Math.max(1, Math.round(result.durationSec / 60))} min
                    </p>
                  </Card>
                </AnimatedContent>
              </li>
            );
          })}
        </ol>
      )}

      <ConfirmDialog
        open={!!pending}
        title="Delete this result?"
        description={
          pending
            ? `${pending.name}'s ${pending.level} placement will be removed. This can't be undone.`
            : ""
        }
        onConfirm={() => {
          if (pending) deleteExamResult(pending.id);
          setPending(null);
        }}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
