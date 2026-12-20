import type { jsPDF } from "jspdf";
import { CEFR_META } from "@/lib/labels";
import type { Block, ExportDoc } from "../document";
import { loadPdfFonts, PDF_FONT } from "./fonts";

/**
 * Renders an `ExportDoc` block tree to a real, selectable-text PDF.
 *
 * Every glyph is drawn as vector text through an embedded TrueType font, so the
 * output can be searched, copied and read at phone width. Nothing here
 * rasterises, and nothing here depends on the DOM — the geometry is computed
 * from numbers so pagination is deterministic and testable.
 */

const PAGE = { width: 595.28, height: 841.89 }; // A4 in points
const MARGIN = { top: 54, right: 48, bottom: 54, left: 48 };
const CONTENT_WIDTH = PAGE.width - MARGIN.left - MARGIN.right;
const CONTENT_BOTTOM = PAGE.height - MARGIN.bottom;

const INK = { r: 6, g: 6, b: 6 };
const MUTED = { r: 110, g: 100, b: 95 };
const BRAND = { r: 230, g: 95, b: 43 };
const RULE = { r: 200, g: 188, b: 180 };
const PALE = { r: 246, g: 241, b: 237 };
const OK = { r: 26, g: 147, b: 46 };
const DANGER = { r: 238, g: 32, b: 28 };

type Cursor = { doc: jsPDF; y: number; page: number };

function setText(doc: jsPDF, size: number, color: { r: number; g: number; b: number }, bold = false) {
  doc.setFont(PDF_FONT, bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(color.r, color.g, color.b);
}

/**
 * Ensure `needed` vertical space is available, adding a page when it is not.
 * Returns the (possibly new) cursor.
 */
function reserve(cursor: Cursor, needed: number): Cursor {
  if (cursor.y + needed <= CONTENT_BOTTOM) return cursor;
  cursor.doc.addPage();
  cursor.page += 1;
  return { ...cursor, y: MARGIN.top };
}

function wrapText(cursor: Cursor, text: string, size: number, lineHeight: number, color = INK, bold = false): Cursor {
  const doc = cursor.doc;
  setText(doc, size, color, bold);
  const lines = doc.splitTextToSize(text, CONTENT_WIDTH) as string[];
  let next = cursor;
  for (const line of lines) {
    next = reserve(next, lineHeight);
    doc.text(line, MARGIN.left, next.y);
    next.y += lineHeight;
  }
  return next;
}

function horizontalRule(cursor: Cursor): Cursor {
  const next = reserve(cursor, 14);
  next.doc.setDrawColor(RULE.r, RULE.g, RULE.b);
  next.doc.setLineWidth(0.7);
  next.doc.line(MARGIN.left, next.y, PAGE.width - MARGIN.right, next.y);
  return { ...next, y: next.y + 12 };
}

function sectionHeading(cursor: Cursor, title: string): Cursor {
  let next = reserve(cursor, 40);
  next.y += 6;
  next = reserve(next, 22);
  setText(next.doc, 11.5, BRAND, true);
  next.doc.text(title.toUpperCase(), MARGIN.left, next.y);
  next = { ...next, y: next.y + 7 };
  next.doc.setDrawColor(BRAND.r, BRAND.g, BRAND.b);
  next.doc.setLineWidth(1.4);
  next.doc.line(MARGIN.left, next.y, MARGIN.left + 28, next.y);
  return { ...next, y: next.y + 13 };
}

function drawVocabTable(cursor: Cursor, rows: { en: string; translation: string; example: string }[]): Cursor {
  const doc = cursor.doc;
  let next = cursor;

  for (const row of rows) {
    setText(doc, 10, MUTED);
    const exampleLines = doc.splitTextToSize(row.example, CONTENT_WIDTH - 24) as string[];
    const blockHeight = 16 + exampleLines.length * 11 + 6;
    // The rule is drawn 8pt above the row's first baseline, so the reservation
    // has to cover it too — otherwise a page break resets `y` to MARGIN.top and
    // the rule is drawn above the margin, where nothing prints by design.
    next = reserve(next, blockHeight + 8);
    // After a page break `next.y` is MARGIN.top, so a rule at `next.y - 8` would
    // sit above the margin and clamping it back to MARGIN.top put it exactly on
    // the first baseline — a rule struck through the first entry on page 2 of
    // every material sheet. Push the row down instead: the reservation already
    // covers the extra 8pt.
    if (next.y - 8 < MARGIN.top) next = { ...next, y: MARGIN.top + 8 };
    const ruleY = next.y - 8;

    doc.setDrawColor(RULE.r, RULE.g, RULE.b);
    doc.setLineWidth(0.5);
    doc.line(MARGIN.left, ruleY, PAGE.width - MARGIN.right, ruleY);

    setText(doc, 10.5, INK, true);
    doc.text(row.en, MARGIN.left, next.y);
    const enWidth = doc.getTextWidth(row.en);

    setText(doc, 9.5, BRAND);
    doc.text(row.translation, MARGIN.left + Math.max(enWidth + 12, 150), next.y);
    next = { ...next, y: next.y + 13 };

    setText(doc, 8.8, MUTED);
    for (const line of exampleLines) {
      doc.text(line, MARGIN.left + 12, next.y);
      next = { ...next, y: next.y + 11 };
    }
    next = { ...next, y: next.y + 4 };
  }

  setText(next.doc, 10, MUTED);
  return { ...next, y: next.y + 6 };
}

function drawDialogue(
  cursor: Cursor,
  setting: string,
  lines: { speaker: string; text: string }[],
): Cursor {
  let next = cursor;
  next = wrapText(next, setting, 9, 12, MUTED);
  next = { ...next, y: next.y + 3 };

  for (const line of lines) {
    const doc = next.doc;
    setText(doc, 9.2, BRAND, true);
    const speakerLabel = `${line.speaker}:`;
    const speakerWidth = doc.getTextWidth(speakerLabel) + 6;
    // Measure with the font the body is actually drawn in. Measuring at the
    // 9.2pt speaker-label size while drawing at 10pt under-wrapped every long
    // line, and the overflow was real: C1's longest line ran 32pt past the
    // right margin.
    setText(doc, 10, INK);
    const wrapped = doc.splitTextToSize(line.text, CONTENT_WIDTH - speakerWidth) as string[];
    next = reserve(next, Math.max(wrapped.length * 12, 14));
    setText(doc, 9.2, BRAND, true);
    doc.text(speakerLabel, MARGIN.left, next.y);
    setText(doc, 10, INK);
    let lineY = next.y;
    for (const segment of wrapped) {
      doc.text(segment, MARGIN.left + speakerWidth, lineY);
      lineY += 12;
    }
    next = { ...next, y: Math.max(lineY, next.y + 14) + 2 };
  }
  setText(next.doc, 10, INK);
  return { ...next, y: next.y + 4 };
}

/**
 * Draw a tick or a cross as vector strokes.
 *
 * `✓` U+2713 and `✗` U+2717 are not in Roboto — jsPDF drops unmapped glyphs
 * silently, so the grammar cards were printing a blank gap where the mark
 * should be, on every example, on every level. Vector strokes cannot go
 * missing.
 */
function drawMark(
  doc: Cursor["doc"],
  kind: "tick" | "cross",
  x: number,
  y: number,
  color: { r: number; g: number; b: number },
): void {
  doc.setDrawColor(color.r, color.g, color.b);
  doc.setLineWidth(1.1);
  doc.setLineCap("round");
  if (kind === "tick") {
    doc.line(x, y - 3.2, x + 2.6, y - 0.4);
    doc.line(x + 2.6, y - 0.4, x + 7.2, y - 7.4);
  } else {
    doc.line(x, y, x + 5.4, y - 5.4);
    doc.line(x + 5.4, y, x, y - 5.4);
  }
}

function drawGrammar(
  cursor: Cursor,
  grammar: { name: string; rule: string; examples: { correct: string; wrong?: string; note: string }[] },
): Cursor {
  let next = cursor;
  next = wrapText(next, grammar.name, 11, 15, INK, true);
  next = { ...next, y: next.y + 2 };
  next = wrapText(next, grammar.rule, 9.8, 13.5, INK);
  next = { ...next, y: next.y + 4 };

  // Inside the card: a left gutter for the tick/cross, drawn as strokes, then
  // an 8pt inset on the right. Every line is wrapped to the text column and the
  // card height is derived from the wrapped line count — a long example used to
  // be drawn on one line straight through the card edge.
  const MARK_GUTTER = 15;
  const CARD_INSET = 8;
  const cardTextW = CONTENT_WIDTH - MARK_GUTTER - CARD_INSET;
  const textX = MARGIN.left + MARK_GUTTER;

  for (const example of grammar.examples) {
    const doc = next.doc;
    setText(doc, 10, INK, true);
    const correctLines = doc.splitTextToSize(example.correct, cardTextW) as string[];
    let wrongLines: string[] = [];
    if (example.wrong) {
      setText(doc, 9.6, MUTED);
      wrongLines = doc.splitTextToSize(example.wrong, cardTextW) as string[];
    }
    setText(doc, 8.6, MUTED);
    const noteLines = doc.splitTextToSize(example.note, cardTextW) as string[];

    const bodyHeight =
      correctLines.length * 12.5 + wrongLines.length * 12 + noteLines.length * 11;
    const cardHeight = bodyHeight + 10;
    // The card's top edge sits 9pt above the first baseline, so the reservation
    // includes that offset; clamping keeps the edge out of the header band if a
    // page break ever leaves `y` at MARGIN.top.
    next = reserve(next, cardHeight + 9);
    const cardTop = Math.max(next.y - 9, MARGIN.top);

    doc.setFillColor(PALE.r, PALE.g, PALE.b);
    doc.roundedRect(MARGIN.left, cardTop, CONTENT_WIDTH, cardHeight, 3, 3, "F");

    let lineY = next.y + 2;
    setText(doc, 10, INK, true);
    let first = true;
    for (const line of correctLines) {
      if (first) drawMark(doc, "tick", MARGIN.left + 6, lineY, OK);
      doc.text(line, textX, lineY);
      lineY += 12.5;
      first = false;
    }
    if (wrongLines.length > 0) {
      setText(doc, 9.6, MUTED);
      let wrongFirst = true;
      for (const line of wrongLines) {
        if (wrongFirst) drawMark(doc, "cross", MARGIN.left + 6, lineY, DANGER);
        doc.text(line, textX, lineY);
        lineY += 12;
        wrongFirst = false;
      }
    }
    setText(doc, 8.6, MUTED);
    for (const line of noteLines) {
      doc.text(line, textX, lineY);
      lineY += 11;
    }
    next = { ...next, y: lineY + 10 };
  }
  return next;
}

/**
 * Exercise prompts carry no answers — the caller has already stripped them.
 * Answer space is left as ruled gaps so a printed sheet is writable.
 */
function drawExercise(cursor: Cursor, number: number, item: Block & { type: "exercise" }): Cursor {
  const doc = cursor.doc;
  let next = cursor;
  const item2 = item.item;
  const label = `${number}.`;
  const indent = 20;

  next = reserve(next, 34);
  setText(doc, 10, BRAND, true);
  doc.text(label, MARGIN.left, next.y);

  setText(doc, 10.2, INK);
  const promptLines = doc.splitTextToSize(item2.prompt, CONTENT_WIDTH - indent) as string[];
  for (const line of promptLines) {
    // Each wrapped line re-checks the boundary. Reserving only once for the
    // whole prompt let a long prompt run past the footer and off the page.
    next = reserve(next, 13);
    setText(doc, 10.2, INK);
    doc.text(line, MARGIN.left + indent, next.y);
    next = { ...next, y: next.y + 13 };
  }

  switch (item2.kind) {
    case "gap": {
      if (item2.hint) {
        // The hint is drawn 2pt above where the prompt left off; reserve for the
        // net 9pt it advances and clamp, so a break can't pull it (and the
        // baseline after it) above the top margin.
        next = reserve(next, 9);
        setText(doc, 8.4, MUTED);
        next = { ...next, y: Math.max(next.y - 2, MARGIN.top) };
        doc.text(`(${item2.hint})`, MARGIN.left + indent, next.y);
        next = { ...next, y: next.y + 11 };
      }
      next = reserve(next, 18);
      doc.setDrawColor(RULE.r, RULE.g, RULE.b);
      doc.setLineWidth(0.5);
      doc.line(MARGIN.left + indent, next.y + 2, MARGIN.left + indent + 200, next.y + 2);
      next = { ...next, y: next.y + 16 };
      break;
    }
    case "choice": {
      for (const [index, option] of item2.options.entries()) {
        next = reserve(next, 14);
        setText(doc, 9.8, INK);
        doc.text(`${String.fromCharCode(97 + index)})  ${option}`, MARGIN.left + indent, next.y);
        next = { ...next, y: next.y + 13 };
      }
      break;
    }
    case "match": {
      const rows = Math.max(item2.left.length, item2.right.length);
      const colWidth = (CONTENT_WIDTH - indent - 20) / 2;
      const rightX = MARGIN.left + indent + colWidth + 12;
      // Both columns are wrapped to their measured column and drawn row by row
      // on a shared baseline, so a long pair advances the block instead of
      // printing through its partner or past the right margin. Measured at the
      // 9.6pt it is drawn in.
      setText(doc, 9.6, INK);
      next = { ...next, y: next.y + 1 };
      for (let row = 0; row < rows; row += 1) {
        setText(doc, 9.6, INK);
        const leftLines = doc.splitTextToSize(
          `${row + 1}. ${item2.left[row] ?? ""}`,
          colWidth,
        ) as string[];
        const rightLines = doc.splitTextToSize(
          `${String.fromCharCode(97 + row)}. ${item2.right[row] ?? ""}`,
          colWidth,
        ) as string[];
        const rowLines = Math.max(leftLines.length, rightLines.length);
        next = reserve(next, rowLines * 14);
        setText(doc, 9.6, INK);
        let rowY = next.y;
        for (let line = 0; line < rowLines; line += 1) {
          if (leftLines[line]) doc.text(leftLines[line], MARGIN.left + indent, rowY);
          if (rightLines[line]) doc.text(rightLines[line], rightX, rowY);
          rowY += 14;
        }
        next = { ...next, y: rowY };
      }
      break;
    }
    case "transform": {
      next = reserve(next, 18);
      doc.setDrawColor(RULE.r, RULE.g, RULE.b);
      doc.setLineWidth(0.5);
      doc.line(MARGIN.left + indent, next.y + 2, PAGE.width - MARGIN.right, next.y + 2);
      next = { ...next, y: next.y + 16 };
      break;
    }
  }
  return { ...next, y: next.y + 6 };
}

function drawWriting(
  cursor: Cursor,
  instruction: string,
  support: string[],
  lines: number,
): Cursor {
  let next = cursor;
  next = wrapText(next, instruction, 9.8, 13.5, INK);
  next = { ...next, y: next.y + 5 };

  const doc = next.doc;
  next = reserve(next, 24);
  setText(doc, 8.6, MUTED, true);
  doc.text("Words you can use", MARGIN.left, next.y);
  next = { ...next, y: next.y + 12 };

  setText(doc, 9.2, INK);
  const joined = support.join("   ·   ");
  const supportLines = doc.splitTextToSize(joined, CONTENT_WIDTH - 12) as string[];
  for (const line of supportLines) {
    next = reserve(next, 12);
    doc.text(line, MARGIN.left + 4, next.y);
    next = { ...next, y: next.y + 12 };
  }
  next = { ...next, y: next.y + 8 };

  for (let index = 0; index < lines; index += 1) {
    next = reserve(next, 22);
    doc.setDrawColor(RULE.r, RULE.g, RULE.b);
    doc.setLineWidth(0.5);
    doc.line(MARGIN.left, next.y, PAGE.width - MARGIN.right, next.y);
    next = { ...next, y: next.y + 22 };
  }
  return next;
}

function drawAnswers(cursor: Cursor, entries: string[]): Cursor {
  let next = cursor;
  for (const entry of entries) {
    // One reservation per entry was not enough: it covered the first line only,
    // and every wrapped line after it advanced `y` unchecked. C2's match entry
    // wraps to four lines (~50pt), so when the answer key started near the
    // bottom of the page the tail printed into the bottom margin. Reserve the
    // per-line leading as each line is reached instead.
    setText(next.doc, 9.6, INK);
    const lines = next.doc.splitTextToSize(entry, CONTENT_WIDTH - 8) as string[];
    for (const line of lines) {
      next = reserve(next, 12.5);
      setText(next.doc, 9.6, INK);
      next.doc.text(line, MARGIN.left + 4, next.y);
      next = { ...next, y: next.y + 12.5 };
    }
  }
  return next;
}

/**
 * The lesson plan: a timed table of stages.
 *
 * Drawn as rows rather than prose because a tutor glances at this mid-call —
 * the eye needs to find "12 min, controlled practice" without reading a
 * paragraph. Each row reserves its full height before drawing so a long
 * instruction cannot straddle a page break.
 *
 * The left column is a fixed 88pt and the name wraps inside it. Drawing the
 * name at a fixed x with no width limit let long stage names ("Warm-up: one
 * thing that went wrong") run straight through the teacher prose — invisible to
 * every text-extraction test, obvious on the page.
 */
const STAGE_LABEL_W = 88;

function drawStages(
  cursor: Cursor,
  rows: { name: string; minutes: number; teacher: string; student: string }[],
): Cursor {
  let next = cursor;
  const colTeacher = MARGIN.left + STAGE_LABEL_W + 12;
  const colWidth = CONTENT_WIDTH - STAGE_LABEL_W - 12;

  for (const row of rows) {
    const doc = next.doc;
    setText(doc, 9.4, BRAND, true);
    const nameLines = doc.splitTextToSize(row.name, STAGE_LABEL_W) as string[];
    const teacherLines = doc.splitTextToSize(row.teacher, colWidth) as string[];
    setText(doc, 9, MUTED);
    const studentLines = doc.splitTextToSize(`Student: ${row.student}`, colWidth) as string[];

    const leftHeight = nameLines.length * 11 + 11; // name lines + the minutes line
    const rightHeight = teacherLines.length * 11.5 + studentLines.length * 11;
    const rowHeight = Math.max(leftHeight, rightHeight) + 14;
    // The row rule is 8pt above the first baseline, reserved together with the
    // row so a page break cannot draw it above the top margin.
    next = reserve(next, rowHeight + 8);
    // Same ordering rule as the vocab table: move the row down rather than
    // clamping the rule onto its baseline after a page break.
    if (next.y - 8 < MARGIN.top) next = { ...next, y: MARGIN.top + 8 };
    const ruleY = next.y - 8;

    doc.setDrawColor(RULE.r, RULE.g, RULE.b);
    doc.setLineWidth(0.5);
    doc.line(MARGIN.left, ruleY, PAGE.width - MARGIN.right, ruleY);

    let leftY = next.y;
    setText(doc, 9.4, BRAND, true);
    for (const line of nameLines) {
      doc.text(line, MARGIN.left, leftY);
      leftY += 11;
    }
    setText(doc, 8.4, MUTED);
    doc.text(`${row.minutes} min`, MARGIN.left, leftY);
    // The minutes line is the last baseline in the left column; the next row
    // must clear whichever column is taller. Advancing by the right column
    // alone put the following row's rule straight through this line whenever
    // the stage name wrapped and the teacher note did not.
    const leftEnd = leftY + 11;

    let y = next.y;
    setText(doc, 9.4, INK);
    for (const line of teacherLines) {
      doc.text(line, colTeacher, y);
      y += 11.5;
    }
    setText(doc, 9, MUTED);
    for (const line of studentLines) {
      doc.text(line, colTeacher, y);
      y += 11;
    }
    next = { ...next, y: Math.max(leftEnd, y) + 8 };
    // `leftEnd` is one line below the last minutes baseline, so the next row's
    // rule lands 3pt under it rather than 8. That is inside the 11pt line box
    // and not a collision, but it is tight — the reservation above must cover
    // whichever column is actually taller, not the nominal `rowHeight`. See
    // "never draws a rule through a line of text" in `render.test.ts`, which is
    // what caught this when the lessons were cut and rows grew shorter.
  }
  return next;
}

/**
 * A sound point with its minimal pairs.
 *
 * The contrast column is the part that earns its space: Russian has no /w/ or
 * /θ/, so a learner has to be shown the *pair* to hear that the difference
 * exists at all.
 *
 * Both cells wrap inside a measured column. The first version drew the target
 * at a fixed x and the contrast at a fixed 120pt offset with no width limit, so
 * any sentence longer than a few words printed straight through its partner —
 * C1's "It was the SILENCE that damaged trust." collided by 69pt.
 */
const PRON_LEFT_W = 214;
const PRON_GAP = 12;
const PRON_RIGHT_W = CONTENT_WIDTH - PRON_LEFT_W - PRON_GAP;

function drawPronunciation(
  cursor: Cursor,
  name: string,
  guidance: string,
  contrasts: { target: string; contrast: string; note: string }[],
): Cursor {
  let next = cursor;
  next = wrapText(next, name, 11, 15, INK, true);
  next = wrapText(next, guidance, 9.8, 13.5, INK);
  next = { ...next, y: next.y + 4 };

  const colRight = MARGIN.left + PRON_LEFT_W + PRON_GAP;

  for (const item of contrasts) {
    const doc = next.doc;
    setText(doc, 10.5, INK, true);
    const targetLines = doc.splitTextToSize(item.target, PRON_LEFT_W) as string[];
    const contrastLines = doc.splitTextToSize(
      `vs. ${item.contrast}`,
      PRON_RIGHT_W,
    ) as string[];
    setText(doc, 8.8, MUTED);
    const noteLines = doc.splitTextToSize(item.note, CONTENT_WIDTH - 16) as string[];

    const pairLines = Math.max(targetLines.length, contrastLines.length);
    next = reserve(next, pairLines * 12.5 + noteLines.length * 11 + 12);

    let y = next.y;
    setText(doc, 10.5, INK, true);
    for (const line of targetLines) {
      doc.text(line, MARGIN.left + 4, y);
      y += 12.5;
    }
    let rightY = next.y;
    setText(doc, 10.5, MUTED);
    for (const line of contrastLines) {
      doc.text(line, colRight, rightY);
      rightY += 12.5;
    }
    y = Math.max(y, rightY);

    setText(doc, 8.8, MUTED);
    for (const line of noteLines) {
      doc.text(line, MARGIN.left + 4, y);
      y += 11;
    }
    next = { ...next, y: y + 3 };
  }
  return next;
}

/**
 * The free-speaking task. Requirements are a checklist, so they are bullets —
 * the tutor can read them out one at a time.
 */
function drawProduction(
  cursor: Cursor,
  instruction: string,
  requirements: string[],
  model?: string,
): Cursor {
  let next = cursor;
  next = wrapText(next, instruction, 9.8, 13.5, INK);
  next = { ...next, y: next.y + 3 };

  for (const requirement of requirements) {
    next = wrapText(next, `•  ${requirement}`, 9.2, 12.5, MUTED);
  }

  if (model) {
    next = { ...next, y: next.y + 4 };
    next = wrapText(next, `Model: ${model}`, 9, 12.5, MUTED);
  }
  return next;
}

/** The close of the call: what landed, what is next, what to watch. */
function drawWrapUp(
  cursor: Cursor,
  achieved: string,
  nextStep: string,
  watchFor: string[],
): Cursor {
  let next = cursor;
  next = wrapText(next, achieved, 9.8, 13.5, INK);
  next = { ...next, y: next.y + 5 };

  next = wrapText(next, "Next step", 9, 12, MUTED, true);
  next = wrapText(next, nextStep, 9.4, 13, INK);
  next = { ...next, y: next.y + 5 };

  next = wrapText(next, "Watch for next time", 9, 12, MUTED, true);
  for (const item of watchFor) {
    next = wrapText(next, `•  ${item}`, 9.2, 12.5, MUTED);
  }
  return next;
}

function drawBlock(cursor: Cursor, block: Block): Cursor {
  switch (block.type) {
    case "title": {
      const next = reserve(cursor, 40);
      setText(next.doc, 24, INK, true);
      const lines = next.doc.splitTextToSize(block.text, CONTENT_WIDTH) as string[];
      let y = next.y + 6;
      for (const line of lines) {
        next.doc.text(line, MARGIN.left, y);
        y += 27;
      }
      return { ...next, y };
    }
    case "subtitle":
      return wrapText(cursor, block.text, 11, 15.5, MUTED);
    case "meta": {
      const next = reserve(cursor, 18);
      setText(next.doc, 8.8, MUTED);
      // Joined and wrapped at the size it is drawn in: the four metadata items
      // are one line only by luck, and measured with no limit they would have
      // run past the right margin on any longer lesson title.
      const metaLines = next.doc.splitTextToSize(
        block.items.join("     ·     "),
        CONTENT_WIDTH,
      ) as string[];
      let y = next.y + 4;
      for (const line of metaLines) {
        next.doc.text(line, MARGIN.left, y);
        y += 11;
      }
      return { ...next, y: next.y + 4 + (metaLines.length - 1) * 11 + 12 };
    }
    case "section":
      return sectionHeading(cursor, block.title);
    case "paragraph":
      return wrapText(cursor, block.text, 9.8, 13.5, INK);
    case "note":
      return wrapText(cursor, block.text, 9, 12.5, MUTED);
    case "vocabTable":
      return drawVocabTable(cursor, block.rows);
    case "dialogue":
      return drawDialogue(cursor, block.setting, block.lines);
    case "grammar":
      return drawGrammar(cursor, block);
    case "exercise":
      return drawExercise(cursor, block.number, block);
    case "writing":
      return drawWriting(cursor, block.instruction, block.support, block.lines);
    case "answers":
      return drawAnswers(cursor, block.entries);
    case "stages":
      return drawStages(cursor, block.rows);
    case "pronunciation":
      return drawPronunciation(cursor, block.name, block.guidance, block.contrasts);
    case "production":
      return drawProduction(cursor, block.instruction, block.requirements, block.model);
    case "wrapUp":
      return drawWrapUp(cursor, block.achieved, block.nextStep, block.watchFor);
    case "spacer": {
      const next = reserve(cursor, block.height + 2);
      return { ...next, y: next.y + block.height };
    }
  }
}

function drawHeaderFooter(doc: jsPDF, title: string, pageCount: number) {
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    setText(doc, 8, MUTED);
    doc.text(title, MARGIN.left, PAGE.height - 30);
    setText(doc, 8, MUTED);
    doc.text(String(page), PAGE.width - MARGIN.right, PAGE.height - 30, { align: "right" });
  }
}

/**
 * Build the PDF and return it as a Blob.
 *
 * `jsPDF` is imported dynamically at call time so its ~340 KB stays in its own
 * chunk and never delays the dashboard's first paint.
 */
export async function renderPdf(document: ExportDoc): Promise<Blob> {
  const [{ jsPDF }, fonts] = await Promise.all([import("jspdf"), loadPdfFonts()]);

  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });

  doc.addFileToVFS("Roboto-Regular.ttf", fonts.regular);
  doc.addFileToVFS("Roboto-Bold.ttf", fonts.bold);
  doc.addFont("Roboto-Regular.ttf", PDF_FONT, "normal");
  doc.addFont("Roboto-Bold.ttf", PDF_FONT, "bold");
  doc.setFont(PDF_FONT, "normal");

  const level = CEFR_META[document.meta.level];
  let cursor: Cursor = { doc, y: MARGIN.top, page: 1 };

  // Masthead: brand on the left, document kind on the right.
  setText(doc, 10, BRAND, true);
  doc.text(document.meta.brand.toUpperCase(), MARGIN.left, cursor.y);
  setText(doc, 8.6, MUTED);
  doc.text(`${document.meta.kind}  ·  ${document.meta.level} ${level.name}`, PAGE.width - MARGIN.right, cursor.y, {
    align: "right",
  });
  cursor = { ...cursor, y: cursor.y + 8 };
  cursor = horizontalRule(cursor);

  for (const block of document.blocks) {
    cursor = drawBlock(cursor, block);
  }

  drawHeaderFooter(doc, `${document.meta.lessonTitle}`, doc.getNumberOfPages());

  return doc.output("blob");
}

/**
 * Render and hand the file to the browser. The filename is set explicitly, so
 * the student gets a sensible name rather than the browser's default.
 */
export async function downloadPdf(document: ExportDoc): Promise<void> {
  const blob = await renderPdf(document);
  const url = URL.createObjectURL(blob);
  try {
    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.download = `${document.fileName}.pdf`;
    window.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    // Revoked on the next tick so Safari has committed the navigation.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
