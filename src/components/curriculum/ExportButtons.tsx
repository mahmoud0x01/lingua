import { useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { lessonFor } from "@/lib/curriculum";
import { buildHomeworkDocument, buildLessonDocument } from "@/lib/curriculum/document";
import type { CEFRLevel } from "@/types";

type Kind = "material" | "homework";

/**
 * Two independent PDF exports for the showcase lesson of a CEFR level.
 *
 * Only the small, pure document builders are imported statically. The renderer
 * is pulled in on click so the jsPDF + font payload stays out of the main
 * bundle (and out of the first paint) until a teacher actually exports.
 */
export function ExportButtons({ level, className }: { level: CEFRLevel; className?: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState<Record<Kind, boolean>>({ material: false, homework: false });
  // The `busy` state is a render-time snapshot, so two clicks in one frame both
  // read `false` and both start an export. This ref is the actual guard; the
  // state only drives the spinner and the disabled attribute.
  const inFlight = useRef<Record<Kind, boolean>>({ material: false, homework: false });

  const run = async (kind: Kind) => {
    if (inFlight.current[kind]) return;
    inFlight.current[kind] = true;
    setBusy((prev) => ({ ...prev, [kind]: true }));
    try {
      const lesson = lessonFor(level);
      const doc = kind === "material" ? buildLessonDocument(lesson) : buildHomeworkDocument(lesson);
      const { downloadPdf } = await import("@/lib/curriculum/pdf/render");
      await downloadPdf(doc);
      toast.notify(
        kind === "material" ? "Material exported" : "Homework exported",
        `${level} · ${lesson.title}`,
      );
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
        <Button
          variant="secondary"
          size="sm"
          className="text-[11.5px]"
          disabled={busy.material}
          aria-busy={busy.material}
          onClick={() => void run("material")}
        >
          {busy.material ? (
            <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="size-3.5" aria-hidden="true" />
          )}
          {busy.material ? "Building PDF…" : "Export material"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="text-[11.5px]"
          disabled={busy.homework}
          aria-busy={busy.homework}
          onClick={() => void run("homework")}
        >
          {busy.homework ? (
            <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="size-3.5" aria-hidden="true" />
          )}
          {busy.homework ? "Building PDF…" : "Export homework"}
        </Button>
      </div>
    </div>
  );
}
