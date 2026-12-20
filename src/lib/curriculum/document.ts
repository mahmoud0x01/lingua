import type { CEFRLevel } from "@/types";
import { CEFR_META } from "@/lib/labels";
import { answerKey, buildHomework } from "./homework";
import type { Homework, HomeworkExercise, TrialLesson, WorkedExample } from "./types";

/**
 * A layout tree, deliberately far away from any PDF library.
 *
 * The three exports (student lesson, tutor script, student worksheet) share one
 * typographic identity, and the only way to guarantee that is for all of them to
 * emit the same block vocabulary and be drawn by the same renderer. Building a
 * `jsPDF` document inline would fork the layout the moment either document
 * changes.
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
  | { type: "objective"; text: string }
  | { type: "workedExample"; item: string; answer: string; why: string; label?: string }
  | { type: "drill"; instruction: string; items: string[] }
  // `objective` comes only from the learner-facing `stage.objective`. A stage
  // that has not been authored yet prints its name and time and nothing else:
  // falling back to the tutor's `stage.student` note puts third-person teacher
  // text on the student's sheet under a heading that promises a goal.
  | { type: "stageBrief"; index: number; name: string; minutes: number; objective?: string }
  | { type: "checklist"; items: string[] }
  | {
      type: "script";
      say: string;
      ask: string;
      ifStuck: string;
      explain: string[];
      practice: {
        instruction: string;
        example?: WorkedExample;
        items: string[];
        answers: string[];
      };
    }
  | { type: "vocabTable"; rows: { en: string; translation: string; example: string }[] }
  | { type: "dialogue"; setting: string; lines: { speaker: string; text: string }[] }
  | {
      type: "grammar";
      name: string;
      rule: string;
      examples: { correct: string; wrong?: string; note: string }[];
    }
  | { type: "exercise"; number: number; item: HomeworkExercise; example?: WorkedExample }
  | { type: "writing"; instruction: string; support: string[]; lines: number }
  | { type: "answers"; entries: string[] }
  | {
      type: "pronunciation";
      name: string;
      guidance: string;
      contrasts: { target: string; contrast: string; note: string }[];
    }
  | { type: "spacer"; height: number };

export interface DocMeta {
  /** Printed at the top of every page. */
  brand: string;
  /** The document's own name: "Lesson material", "Tutor script" or "Homework". */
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

function workedExampleBlock(example: WorkedExample, label?: string): Block {
  return label
    ? { type: "workedExample", item: example.item, answer: example.answer, why: example.why, label }
    : { type: "workedExample", item: example.item, answer: example.answer, why: example.why };
}

/** Header shared by every document: the lesson's name, promise and key facts. */
function openingBlocks(lesson: TrialLesson): Block[] {
  const level = CEFR_META[lesson.level];
  return [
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
  ];
}

/**
 * The student handout: what the tutor sends before the call.
 *
 * Written from the learner's point of view, so nothing here may be tutor voice.
 * Every string printed is either authored for this audience — `stage.objective`,
 * `stage.studentTask`, the worked examples, `selfCheck` — or neutral teaching
 * content the lesson already carries (vocab, dialogue, grammar, exercises).
 * The stage script is excluded entirely: its `say`, `ask`, `ifStuck`,
 * `practice.instruction` and `practice.answers` are spoken by a tutor, and an
 * instruction that only makes sense with a person speaking it is worse than
 * absent on a sheet read in silence. Answers appear once, at the back, after
 * every exercise — a key that sits beside its question is a copied answer.
 */
export function buildStudentLessonDocument(lesson: TrialLesson): ExportDoc {
  const blocks: Block[] = [...openingBlocks(lesson)];

  blocks.push({ type: "section", title: "What you will be able to do" });
  // `promise` is the fallback, not a duplicate: the section is the learner's
  // first orientation, and an empty one reads as a broken document.
  blocks.push({ type: "objective", text: lesson.objective ?? lesson.promise });

  blocks.push({ type: "section", title: "Vocabulary" });
  blocks.push({
    type: "paragraph",
    text: GLOSS_FIRST.has(lesson.level)
      ? "Read each word aloud, then its example. Say each word three times."
      : "Read each word and its example. Cover the gloss and check you know it.",
  });
  blocks.push({
    type: "vocabTable",
    rows: lesson.vocab.map((item) => ({
      en: item.en,
      translation: item.translation,
      example: item.example,
    })),
  });

  blocks.push({ type: "section", title: "Dialogue" });
  blocks.push({ type: "dialogue", setting: lesson.dialogue.setting, lines: lesson.dialogue.lines });
  blocks.push({
    type: "note",
    text: "Read it aloud twice. The second time, use only the left-hand speaker and say both parts.",
  });

  blocks.push({ type: "section", title: "Language point" });
  blocks.push({
    type: "grammar",
    name: lesson.grammar.name,
    rule: lesson.grammar.rule,
    examples: lesson.grammar.examples,
  });

  if (lesson.pronunciation) {
    blocks.push({ type: "section", title: "Sound" });
    blocks.push({
      type: "pronunciation",
      name: lesson.pronunciation.name,
      guidance: lesson.pronunciation.guidance,
      contrasts: lesson.pronunciation.contrasts,
    });
  }

  // Only stages that carry a learner-facing field print anything, and the
  // section exists only when at least one does. Every other stage field is
  // tutor voice (`stage.teacher`, `stage.student`, `script.practice.instruction`
  // — "I ask a short question, you answer out loud"), and putting it here is
  // the leak this document exists to avoid. Until a level is authored the
  // section is absent rather than empty.
  const staged = lesson.stages
    .map((stage, index) => ({ stage, index }))
    .filter(({ stage }) => Boolean(stage.objective || stage.studentTask));
  if (staged.length > 0) {
    blocks.push({ type: "section", title: "Work through the lesson" });
    for (const { stage, index } of staged) {
      blocks.push({
        type: "stageBrief",
        index: index + 1,
        name: stage.name,
        minutes: stage.minutes,
        ...(stage.objective ? { objective: stage.objective } : {}),
      });
      // No learner-facing task, no drill: the practice items without the
      // instruction that turns them into a task would be a list with no verb.
      if (!stage.studentTask) continue;
      if (stage.script.practice.example) {
        blocks.push(workedExampleBlock(stage.script.practice.example, "Example"));
      }
      blocks.push({
        type: "drill",
        instruction: stage.studentTask,
        items: stage.script.practice.items,
      });
    }
  }

  blocks.push({ type: "section", title: "Exercises" });
  blocks.push({ type: "paragraph", text: "Write your answers on this sheet. The key is on the last page." });
  const homework: Homework = buildHomework(lesson);
  homework.exercises.forEach((item, index) => {
    const source = lesson.exercises[index];
    // The example is its own block rather than a field on the exercise: it is
    // shown once, above the items, and folding it into the exercise would let a
    // renderer print it a second time beside the questions.
    if (source?.example) blocks.push(workedExampleBlock(source.example, `Example ${index + 1}`));
    blocks.push({ type: "exercise", number: index + 1, item });
  });

  blocks.push({ type: "section", title: "Write your own" });
  blocks.push({
    type: "writing",
    instruction: homework.writing.instruction,
    support: homework.writing.support,
    lines: Math.min(homework.writing.sentenceCount + 2, 6),
  });

  if (lesson.wrapUp.selfCheck && lesson.wrapUp.selfCheck.length > 0) {
    blocks.push({ type: "section", title: "Check yourself" });
    blocks.push({ type: "checklist", items: lesson.wrapUp.selfCheck });
  }

  // Last on purpose: everything above it is the work, this is the marking.
  blocks.push({ type: "section", title: "Answer key" });
  blocks.push({ type: "answers", entries: answerKey(lesson) });
  blocks.push({
    type: "note",
    text: `Model answer for "Write your own": ${lesson.production.model}`,
  });

  blocks.push({ type: "section", title: "What to practise next" });
  blocks.push({ type: "note", text: lesson.wrapUp.nextStep });

  return {
    fileName: `lingua-${slug(lesson.level)}-${slug(lesson.title)}-lesson`,
    meta: metaFor(lesson, "Lesson material"),
    blocks,
  };
}

/**
 * The tutor's playbook: the call as a script, for someone with no screen.
 *
 * This is the only document that prints stage answers inline, because it is the
 * only one its reader is allowed to see them in: the tutor needs the model answer
 * beside the question while the student is answering.
 */
export function buildTutorScriptDocument(lesson: TrialLesson): ExportDoc {
  const blocks: Block[] = [
    { type: "title", text: lesson.title },
    { type: "subtitle", text: `Tutor script · ${lesson.level} · ${lesson.durationMin} minutes` },
    { type: "meta", items: [lesson.promise, lesson.focus] },
    { type: "spacer", height: 4 },

    { type: "section", title: "Opening" },
    { type: "note", text: lesson.playbook.opening },

    { type: "section", title: "What to have on screen" },
    { type: "note", text: lesson.playbook.onScreen.join(" · ") },

    { type: "section", title: "Correction policy" },
    { type: "note", text: lesson.playbook.correction },

    { type: "section", title: "The lesson, stage by stage" },
  ];

  lesson.stages.forEach((stage, index) => {
    blocks.push({
      type: "stageBrief",
      index: index + 1,
      name: stage.name,
      minutes: stage.minutes,
      // The goal, never `stage.teacher`: "Model the form on the board" is an
      // instruction, not an objective, and the script below already says it.
      ...(stage.objective ? { objective: stage.objective } : {}),
    });
    blocks.push({
      type: "script",
      say: stage.script.say,
      ask: stage.script.ask,
      ifStuck: stage.script.ifStuck,
      explain: [...stage.script.explain],
      practice: {
        instruction: stage.script.practice.instruction,
        ...(stage.script.practice.example ? { example: stage.script.practice.example } : {}),
        items: [...stage.script.practice.items],
        answers: [...stage.script.practice.answers],
      },
    });
  });

  blocks.push({ type: "section", title: "If they say yes" });
  blocks.push({ type: "note", text: lesson.playbook.closing });

  return {
    fileName: `lingua-${slug(lesson.level)}-${slug(lesson.title)}-tutor`,
    meta: metaFor(lesson, "Tutor script"),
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
