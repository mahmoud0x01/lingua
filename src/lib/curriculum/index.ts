import type { CEFRLevel } from "@/types";
import type { TrialLesson } from "./types";
import { A1_LESSON } from "./lessons/a1";
import { A2_LESSON } from "./lessons/a2";
import { B1_LESSON } from "./lessons/b1";
import { B2_LESSON } from "./lessons/b2";
import { C1_LESSON } from "./lessons/c1";
import { C2_LESSON } from "./lessons/c2";

/**
 * One trial lesson per CEFR level.
 *
 * A trial is the 20-minute sample that wins a paying student; the 40-minute
 * plan lessons are a separate, later deliverable and are not in this map.
 *
 * Keyed by level so a lookup can never return a lesson for the wrong band —
 * the type makes every level required, so adding a level to `CEFRLevel`
 * without authoring its lesson is a compile error rather than a blank screen
 * mid-call.
 */
export const TRIAL_LESSONS: Record<CEFRLevel, TrialLesson> = {
  A1: A1_LESSON,
  A2: A2_LESSON,
  B1: B1_LESSON,
  B2: B2_LESSON,
  C1: C1_LESSON,
  C2: C2_LESSON,
};

export function lessonFor(level: CEFRLevel): TrialLesson {
  return TRIAL_LESSONS[level];
}
