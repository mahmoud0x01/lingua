import type { CEFRLevel } from "@/types";
import { CEFR_META } from "@/lib/labels";
import { answerKey, buildHomework } from "./homework";
import type { Homework, HomeworkExercise, TrialLesson } from "./types";

/**
 * A layout tree, deliberately far away from any PDF library.
 *
 * The two exports (teaching material, student worksheet) share one typographic
 * identity, and the only way to guarantee that is for both to emit the same
 * block vocabulary and be drawn by the same renderer. Building a `jsPDF`
 * document inline would fork the layout the moment either document changes.
 *
 * Nothing here knows about page sizes, margins or pagination — that is the
 * renderer's problem. This layer only decides *what* is printed and *in what
 * order*, which is the part worth testing.
 */
export type Block =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "meta"; items: string[] }
  | { type: "section"; title: string }
  | { type: "paragraph"; text: string }
  | { type: "note"; text: string }
  | { type: "vocabTable"; rows: { en: string; translation: string; example: string }[] }
  | { type: "dialogue"; setting: string; lines: { speaker: string; text: string }[] }
  | {
      type: "grammar";
      name: string;
      rule: string;
      examples: { correct: string; wrong?: string; note: string }[];
    }
  | { type: "exercise"; number: number; item: HomeworkExercise }
  | { type: "writing"; instruction: string; support: string[]; lines: number }
  | { type: "answers"; entries: string[] }
  | {
      type: "stages";
      rows: { name: string; minutes: number; teacher: string; student: string }[];
    }
  | {
      type: "pronunciation";
      name: string;
      guidance: string;
      contrasts: { target: string; contrast: string; note: string }[];
    }
  | { type: "production"; instruction: string; requirements: string[]; model?: string }
  | { type: "wrapUp"; achieved: string; nextStep: string; watchFor: string[] }
  | { type: "spacer"; height: number };

export interface DocMeta {
  /** Printed at the top of every page. */
  brand: string;
  /** The document's own name: "Lesson material" or "Homework". */
  kind: string;
  level: CEFRLevel;
  lessonTitle: string;
}

/**
 * Named `ExportDoc` rather than `Document` on purpose: `Document` is a DOM
 * global, and shadowing it in a module that consumers import from invites a
 * confusing collision.
 */
export interface ExportDoc {
  /** Used as the download filename, without extension. */
  fileName: string;
  meta: DocMeta;
  blocks: Block[];
}

const BRAND = "Lingua";

/**
 * Levels whose learners cannot yet read an English definition, so the Russian
 * gloss is the only accessible gloss. Kept as a named set rather than an inline
 * comparison so the intent is documented where it is applied.
 */
const GLOSS_FIRST: ReadonlySet<CEFRLevel> = new Set<CEFRLevel>(["A1", "A2"]);

function slug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function metaFor(lesson: TrialLesson, kind: string): DocMeta {
  return { brand: BRAND, kind, level: lesson.level, lessonTitle: lesson.title };
}

/**
 * The tutor-facing lesson plan: everything needed to teach the lesson off one
 * sheet, including the answers.
 */
export function buildLessonDocument(lesson: TrialLesson): ExportDoc {
  const level = CEFR_META[lesson.level];
  const blocks: Block[] = [
    { type: "title", text: lesson.title },
    { type: "subtitle", text: lesson.promise },
    {
      type: "meta",
      items: [
        `${lesson.level} · ${level.name}`,
        `${lesson.durationMin} minutes`,
        `${lesson.vocab.length} new words`,
        `${lesson.exercises.length} exercises`,
      ],
    },
    { type: "spacer", height: 4 },

    { type: "section", title: "What this level is" },
    { type: "paragraph", text: lesson.focus },

    { type: "section", title: "Lesson plan" },
    {
      type: "stages",
      rows: lesson.stages.map((stage) => ({
        name: stage.name,
        minutes: stage.minutes,
        teacher: stage.teacher,
        student: stage.student,
      })),
    },

    { type: "section", title: "Vocabulary" },
    {
      type: "paragraph",
      text: GLOSS_FIRST.has(lesson.level)
        ? "Read each word aloud, then the example. The student repeats after you."
        : "Elicit the meaning before giving the gloss — at this level most words are recognisable in context.",
    },
    {
      type: "vocabTable",
      rows: lesson.vocab.map((item) => ({
        en: item.en,
        translation: item.translation,
        example: item.example,
      })),
    },

    { type: "section", title: "Dialogue" },
    { type: "dialogue", setting: lesson.dialogue.setting, lines: lesson.dialogue.lines },
    {
      type: "note",
      text: "Read it once together, then swap roles. Ask the student to tell it back from memory.",
    },

    { type: "section", title: "Grammar" },
    {
      type: "grammar",
      name: lesson.grammar.name,
      rule: lesson.grammar.rule,
      examples: lesson.grammar.examples,
    },

    ...(lesson.pronunciation
      ? [
          { type: "section", title: "Pronunciation" } as Block,
          {
            type: "pronunciation",
            name: lesson.pronunciation.name,
            guidance: lesson.pronunciation.guidance,
            contrasts: lesson.pronunciation.contrasts,
          } as Block,
        ]
      : []),

    { type: "section", title: "Practice" },
    { type: "paragraph", text: "Work through these together. The answers are on the last page." },
    ...buildHomework(lesson).exercises.map((item, index): Block => ({
      type: "exercise",
      number: index + 1,
      item,
    })),

    { type: "section", title: "Free speaking" },
    {
      type: "production",
      instruction: lesson.production.instruction,
      requirements: lesson.production.requirements,
    },

    { type: "section", title: "Closing the call" },
    {
      type: "wrapUp",
      achieved: lesson.wrapUp.achieved,
      nextStep: lesson.wrapUp.nextStep,
      watchFor: lesson.wrapUp.watchFor,
    },

    { type: "section", title: "Answer key" },
    { type: "answers", entries: answerKey(lesson) },
    {
      type: "note",
      text: `Model answer for the free-speaking task: ${lesson.production.model}`,
    },
  ];

  return {
    fileName: `lingua-${slug(lesson.level)}-${slug(lesson.title)}-material`,
    meta: metaFor(lesson, "Lesson material"),
    blocks,
  };
}

/**
 * The student-facing worksheet.
 *
 * Shares the lesson's vocabulary and exercises, minus every answer, plus a
 * writing task built from the lesson's own word list. No model call, no clock,
 * so re-exporting after a call produces a byte-identical sheet.
 */
export function buildHomeworkDocument(lesson: TrialLesson): ExportDoc {
  const homework: Homework = buildHomework(lesson);

  const blocks: Block[] = [
    { type: "title", text: homework.lessonTitle },
    {
      type: "subtitle",
      text: `Homework · ${homework.level} · from your trial lesson`,
    },
    { type: "meta", items: ["Name:", "Date:"] },
    { type: "spacer", height: 4 },

    { type: "section", title: "Words from the lesson" },
    { type: "paragraph", text: "Read these again before you start. Use them in the exercises." },
    {
      type: "vocabTable",
      rows: homework.vocab.map((item) => ({
        en: item.en,
        translation: item.translation,
        example: item.example,
      })),
    },

    { type: "section", title: "Grammar reminder" },
    { type: "grammar", name: lesson.grammar.name, rule: lesson.grammar.rule, examples: lesson.grammar.examples },

    { type: "section", title: "Exercises" },
    { type: "paragraph", text: "Write your answers on this sheet or in your notebook." },
    ...homework.exercises.map((item, index): Block => ({
      type: "exercise",
      number: index + 1,
      item,
    })),

    { type: "section", title: "Writing" },
    {
      type: "writing",
      instruction: homework.writing.instruction,
      support: homework.writing.support,
      // Ruled lines for the prompt's sentence count, plus a spare. The spare is
      // what keeps the closing note on the same page: at `sentenceCount + 2`
      // C2 (six sentences, the longest instruction and word list) drew its last
      // rule at 760pt and pushed the note, 13.5pt tall, past the 787.89pt
      // content bottom onto a page of its own. Six sentences fit comfortably in
      // this much room — the A1/A2 sheets ask for four and give the same six.
      lines: Math.min(homework.writing.sentenceCount + 2, 6),
    },

    {
      type: "note",
      text: "Bring this sheet to the next lesson. We will read your writing together.",
    },
  ];

  return {
    fileName: `lingua-${slug(lesson.level)}-${slug(lesson.title)}-homework`,
    meta: metaFor(lesson, "Homework"),
    blocks,
  };
}
