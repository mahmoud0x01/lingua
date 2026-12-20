import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { buttonClass } from "@/components/ui/primitives";
import { ExportButtons } from "@/components/curriculum/ExportButtons";
import { LessonSheet } from "@/components/curriculum/LessonSheet";
import { lessonFor } from "@/lib/curriculum";
import { CEFR_LEVELS } from "@/types";
import type { CEFRLevel } from "@/types";

const LEVEL_SET = new Set<string>(CEFR_LEVELS);

/**
 * The trial-call screen: one level in, the whole lesson out.
 *
 * This exists so a tutor can assign a level on the trial card and start
 * teaching from the same flow, on one shared screen, without exporting a PDF
 * first. The PDF is still one click away for the student's copy.
 *
 * The level comes from the URL, so an unknown or missing value must bounce
 * rather than throw — a hand-typed `/trial/Z9` is a routing miss, not a crash.
 */
export function TrialPlaybook() {
  const { level } = useParams<{ level: string }>();
  if (!level || !LEVEL_SET.has(level)) return <Navigate to="/trials" replace />;

  const cefr = level as CEFRLevel;
  const lesson = lessonFor(cefr);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/trials" className={buttonClass("ghost", "sm", "gap-1.5")}>
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to trials
        </Link>
        <ExportButtons level={cefr} />
      </div>

      {/* The sheet's own header prints "<LEVEL> · trial lesson", which names
          the kind but not what makes it different from a paid lesson. When
          40-minute plan lessons ship, this line is what separates the sample
          from the lesson the student pays for. */}
      <p className="text-[13px] leading-snug text-ink/60">
        20-minute trial · the sample, not the paid lesson
      </p>

      <LessonSheet lesson={lesson} level={cefr} />
    </div>
  );
}
