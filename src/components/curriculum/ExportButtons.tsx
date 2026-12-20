import { useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { lessonFor } from "@/lib/curriculum";
import {
  buildHomeworkDocument,
  buildStudentLessonDocument,
  buildTutorScriptDocument,
} from "@/lib/curriculum/document";
import type { ExportDoc } from "@/lib/curriculum/document";
import type { TrialLesson } from "@/lib/curriculum/types";
import type { CEFRLevel } from "@/types";

type Kind = "lesson" | "tutor" | "homework";

interface KindSpec {
  /** Button text. Short because three buttons share one row. */
  label: string;
  /** Spoken on hover, where the difference between the two PDFs is invisible. */
  title?: string;
  build: (lesson: TrialLesson) => ExportDoc;
  /** Case and full stop are the toast's, so the label reads like a sentence. */
  toast: string;
}

/**
 * The three PDF exports for a level's trial lesson, in learner order: the
 * handout the student gets, the script only the tutor reads, then homework.
 *
 * Three buttons rather than a menu because exporting the wrong document to a
 * student is the failure mode here — a menu hides which one is which until it is
 * open, and the labels are the whole safeguard.
 */
const KINDS: Record<Kind, KindSpec> = {
  lesson: {
    label: "Lesson PDF",
    title: "the student's handout: answer key at the back",
    build: buildStudentLessonDocument,
    toast: "Lesson exported",
  },
  tutor: {
    label: "Tutor script",
    title: "the playbook on paper, answers beside each item",
    build: buildTutorScriptDocument,
    toast: "Tutor script exported",
  },
  homework: {
    label: "Homework",
    title: "a worksheet with no answers on it",
    build: buildHomeworkDocument,
    toast: "Homework exported",
  },
};

const ORDER: Kind[] = ["lesson", "tutor", "homework"];

/**
 * Only the small, pure document builders are imported statically. The renderer
 * is pulled in on click so the jsPDF + font payload stays out of the main
 * bundle (and out of the first paint) until a teacher actually exports.
 */
export function ExportButtons({ level, className }: { level: CEFRLevel; className?: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState<Record<Kind, boolean>>({
    lesson: false,
    tutor: false,
    homework: false,
  });
  // The `busy` state is a render-time snapshot, so two clicks in one frame both
  // read `false` and both start an export. This ref is the actual guard; the
  // state only drives the spinner and the disabled attribute.
  const inFlight = useRef<Record<Kind, boolean>>({
    lesson: false,
    tutor: false,
    homework: false,
  });

  const run = async (kind: Kind) => {
    if (inFlight.current[kind]) return;
    inFlight.current[kind] = true;
    setBusy((prev) => ({ ...prev, [kind]: true }));
    try {
      const lesson = lessonFor(level);
      const doc = KINDS[kind].build(lesson);
      const { downloadPdf } = await import("@/lib/curriculum/pdf/render");
      await downloadPdf(doc);
      toast.notify(KINDS[kind].toast, `${level} · ${lesson.title}`);
    } catch (error) {
      console.error("PDF export failed", error);
      toast.notify(
        "Export failed",
        "Could not build the PDF. Check your connection and try again.",
      );
    } finally {
      inFlight.current[kind] = false;
      setBusy((prev) => ({ ...prev, [kind]: false }));
    }
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        {ORDER.map((kind) => {
          const spec = KINDS[kind];
          return (
            <Button
              key={kind}
              variant="secondary"
              size="sm"
              className="text-[11.5px]"
              title={spec.title}
              disabled={busy[kind]}
              aria-busy={busy[kind]}
              onClick={() => void run(kind)}
            >
              {busy[kind] ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-3.5" aria-hidden="true" />
              )}
              {busy[kind] ? "Building PDF…" : spec.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
