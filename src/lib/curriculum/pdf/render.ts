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

/** Move a unit to a fresh page when it will not fit where it is but does fit on one page. */
type KeepTogether = (start: Cursor, draw: (from: Cursor) => Cursor) => Cursor;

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

/**
 * Inline emphasis, the one piece of markup authored lesson strings carry:
 * `**word**` marks a phrase the task asks the learner to identify (the time
 * marker, the bold claim, the focused phrase). It is not decoration — a task
 * that says "mark the bold claim" is broken if the claim prints as plain text.
 * Roboto has no mathematical-bold glyphs, so the markers are parsed into font
 * runs rather than printed.
 */
type InlineRun = { text: string; bold: boolean };
type InlineLine = { spans: InlineRun[]; width: number };

function measureRun(doc: jsPDF, text: string, size: number, bold: boolean): number {
  setText(doc, size, INK, bold);
  return doc.getTextWidth(text);
}

function parseInlineRuns(text: string, baseBold = false): InlineRun[] {
  const runs: InlineRun[] = [];
  const marker = /\*\*([^*]+)\*\*/g;
  let last = 0;
  for (let match = marker.exec(text); match; match = marker.exec(text)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index), bold: baseBold });
    runs.push({ text: match[1] ?? "", bold: !baseBold });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), bold: baseBold });
  return runs;
}

function wrapInline(doc: jsPDF, text: string, size: number, maxWidth: number, baseBold = false): InlineLine[] {
  type Word = { spans: InlineRun[]; width: number };
  const words: Word[] = [];
  let current: InlineRun[] = [];

  const flushWord = () => {
    if (current.length === 0) return;
    const width = current.reduce((sum, span) => sum + measureRun(doc, span.text, size, span.bold), 0);
    words.push({ spans: current, width });
    current = [];
  };

  for (const run of parseInlineRuns(text, baseBold)) {
    for (const part of run.text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        flushWord();
      } else {
        const previous = current[current.length - 1];
        if (previous && previous.bold === run.bold) previous.text += part;
        else current.push({ text: part, bold: run.bold });
      }
    }
  }
  flushWord();

  const spaceWidth = measureRun(doc, " ", size, false);
  const lines: InlineLine[] = [];
  let lineWords: Word[] = [];
  let lineWidth = 0;

  const flushLine = () => {
    if (lineWords.length === 0) return;
    const spans: InlineRun[] = [];
    const append = (span: InlineRun) => {
      const previous = spans[spans.length - 1];
      if (previous && previous.bold === span.bold) previous.text += span.text;
      else spans.push({ ...span });
    };
    for (const [index, word] of lineWords.entries()) {
      if (index > 0) append({ text: " ", bold: baseBold });
      for (const span of word.spans) append(span);
    }
    lines.push({ spans, width: lineWidth });
    lineWords = [];
    lineWidth = 0;
  };

  for (const word of words) {
    const extra = (lineWords.length > 0 ? spaceWidth : 0) + word.width;
    if (lineWords.length > 0 && lineWidth + extra > maxWidth) flushLine();
    lineWidth += (lineWords.length > 0 ? spaceWidth : 0) + word.width;
    lineWords.push(word);
  }
  flushLine();
  return lines.length > 0 ? lines : [{ spans: [], width: 0 }];
}

function drawInlineLine(
  doc: jsPDF,
  line: InlineLine,
  x: number,
  baseline: number,
  size: number,
  color: { r: number; g: number; b: number },
): number {
  let cursorX = x;
  for (const span of line.spans) {
    setText(doc, size, color, span.bold);
    doc.text(span.text, cursorX, baseline);
    cursorX += doc.getTextWidth(span.text);
  }
  return cursorX;
}

type TextLayout = { plain: string[]; rich?: undefined } | { plain?: undefined; rich: InlineLine[] };

/** Wrap one field, taking the authored emphasis path only when `**` is present. */
function layoutText(
  doc: jsPDF,
  text: string,
  size: number,
  maxWidth: number,
  baseBold = false,
): TextLayout {
  if (text.includes("**")) return { rich: wrapInline(doc, text, size, maxWidth, baseBold) };
  setText(doc, size, INK, baseBold);
  return { plain: doc.splitTextToSize(text, maxWidth) as string[] };
}

function layoutLineCount(layout: TextLayout): number {
  return layout.rich ? layout.rich.length : layout.plain.length;
}

/** Draw a wrapped field a line at a time; returns the baseline after the last line. */
function drawTextLayout(
  doc: jsPDF,
  layout: TextLayout,
  x: number,
  startY: number,
  size: number,
  leading: number,
  color: { r: number; g: number; b: number },
  baseBold = false,
): number {
  let y = startY;
  if (layout.rich) {
    for (const line of layout.rich) {
      drawInlineLine(doc, line, x, y, size, color);
      y += leading;
    }
    return y;
  }
  setText(doc, size, color, baseBold);
  for (const line of layout.plain) {
    doc.text(line, x, y);
    y += leading;
  }
  return y;
}

function wrapText(cursor: Cursor, text: string, size: number, lineHeight: number, color = INK, bold = false): Cursor {
  const doc = cursor.doc;
  if (text.includes("**")) {
    const lines = wrapInline(doc, text, size, CONTENT_WIDTH, bold);
    let next = cursor;
    for (const line of lines) {
      next = reserve(next, lineHeight);
      drawInlineLine(next.doc, line, MARGIN.left, next.y, size, color);
      next.y += lineHeight;
    }
    return next;
  }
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
  let next = reserve(cursor, 14);
  // A rule drawn at a baseline is a rule struck through a word. After a page
  // break `reserve` returns `y === MARGIN.top`, so the rule needs its own 7pt
  // of lead-in or it lands on the first line's baseline.
  next = { ...next, y: Math.max(next.y, MARGIN.top + 7) };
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
  name: string | undefined,
  guidance: string,
  contrasts: { target: string; contrast: string; note: string }[],
): Cursor {
  let next = cursor;
  // The heading is optional: most authored lessons put the point in the
  // guidance itself, and an empty heading would leave a blank line above it.
  if (name?.trim()) {
    next = wrapText(next, name, 11, 15, INK, true);
  }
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

/** The three-line shape every worked example shares. */
type WorkedExample = { item: string; answer: string; why: string };

const WHITE = { r: 255, g: 255, b: 255 };

/**
 * An uppercase tracked label.
 *
 * 0.4pt of letter spacing at 7.5pt is what separates a field label from body
 * copy when both are set in the same weight. `setCharSpace` is global state on
 * the graphics state, so it is reset in the same helper that sets it —
 * forgetting the reset tracked every run drawn after the first one.
 */
function fieldLabel(doc: jsPDF, text: string, x: number, y: number, color = BRAND): void {
  setText(doc, 7.5, color, true);
  doc.setCharSpace(0.4);
  doc.text(text.toUpperCase(), x, y);
  doc.setCharSpace(0);
}

/**
 * The lesson's promise, not body copy.
 *
 * A tinted panel with a brand rule down the left because this is the one
 * sentence the learner should be able to find again while working. Panel and
 * rule are reserved together with the text: a wash drawn without reserving its
 * height gets split by a page break and leaves a bare band at the foot of the
 * previous page.
 */
function drawObjective(cursor: Cursor, text: string): Cursor {
  const doc = cursor.doc;
  const RULE_INSET = 8;
  const RULE_W = 2.5;
  const textX = MARGIN.left + RULE_INSET + RULE_W + 7;
  const textW = PAGE.width - MARGIN.right - textX - 8;

  setText(doc, 9.8, INK);
  const lines = doc.splitTextToSize(text, textW) as string[];
  const height = 12 + lines.length * 13.5;
  const next = reserve(cursor, height);
  const top = next.y;

  doc.setFillColor(PALE.r, PALE.g, PALE.b);
  doc.rect(MARGIN.left, top, CONTENT_WIDTH, height, "F");
  doc.setFillColor(BRAND.r, BRAND.g, BRAND.b);
  doc.rect(MARGIN.left + RULE_INSET, top, RULE_W, height, "F");

  setText(doc, 9.8, INK);
  let y = top + 6 + 9.6;
  for (const line of lines) {
    doc.text(line, textX, y);
    y += 13.5;
  }
  return { ...next, y: top + height + 6 };
}

/**
 * One solved item, drawn subordinate to whatever follows it.
 *
 * A bordered box, nothing filled, indented 10pt from the margin and narrowed by
 * the same amount: the indent is what tells the reader "this is an example of
 * the drill below" rather than a drill of its own. Fields are labelled in a
 * fixed 40pt gutter so `Item:`, `Answer:` and `Why:` line up and the wrapped
 * continuation clears the label rather than tucking under it.
 *
 * Shared by the `workedExample` block, `exercise` examples and the tutor
 * script's practice example — one drawing routine, three callers, so they
 * cannot drift apart.
 */
function drawWorkedExample(
  cursor: Cursor,
  example: WorkedExample,
  options: { label?: string; indent?: number } = {},
): Cursor {
  const doc = cursor.doc;
  const indent = options.indent ?? 10;
  const boxX = MARGIN.left + indent;
  const boxW = CONTENT_WIDTH - indent;
  const LABEL_W = 40;
  const PAD = 8;
  const textX = boxX + PAD + LABEL_W;
  const textW = boxW - PAD - LABEL_W - PAD;

  const itemLayout = layoutText(doc, example.item, 9.8, textW);
  const answerLayout = layoutText(doc, example.answer, 9.8, textW, true);
  const whyLayout = layoutText(doc, example.why, 9.8, textW);

  const labelH = 11;
  const boxH =
    PAD * 2 +
    layoutLineCount(itemLayout) * 13 +
    layoutLineCount(answerLayout) * 13 +
    layoutLineCount(whyLayout) * 12.5 +
    4;
  // The label's caps reach ~5.6pt above its baseline. After a page break
  // `reserve` hands back `MARGIN.top`, so the label needs the same 6pt of
  // headroom as the script's field labels or its top edge sits in the header
  // band. Reserved with the block, not clamped onto it afterwards.
  const HEADROOM = 6;
  let next = reserve(cursor, labelH + boxH + HEADROOM);
  next = { ...next, y: Math.max(next.y, MARGIN.top + HEADROOM) };

  fieldLabel(doc, options.label ?? "Worked example", boxX, next.y);
  const boxTop = next.y + 3;

  doc.setDrawColor(RULE.r, RULE.g, RULE.b);
  doc.setLineWidth(0.5);
  doc.rect(boxX, boxTop, boxW, boxH, "S");

  // Every field's label sits on the same baseline as the first line of its
  // text, so the label reads as a gutter marker rather than a separate line.
  // The text column starts at a fixed `textX`; no label can then push the
  // wrapping and no tall answer can close the box early.
  const rows: { name: string; layout: TextLayout; leading: number; color: typeof INK; bold: boolean }[] = [
    { name: "Item", layout: itemLayout, leading: 13, color: INK, bold: false },
    { name: "Answer", layout: answerLayout, leading: 13, color: OK, bold: true },
    { name: "Why", layout: whyLayout, leading: 12.5, color: MUTED, bold: false },
  ];
  let y = boxTop + PAD + 9.6;
  for (const row of rows) {
    fieldLabel(doc, row.name, boxX + PAD, y);
    const lineY = drawTextLayout(
      doc,
      row.layout,
      textX,
      y,
      9.8,
      row.leading,
      row.color,
      row.bold,
    );
    y = lineY + 2;
  }

  return { ...next, y: boxTop + boxH + 8 };
}

/**
 * A numbered practice list with no answers: the learner writes on the sheet.
 *
 * Hanging indent, so a wrapped second line starts under the text and not under
 * the number. The 6pt under each item is writing room on a printed sheet —
 * more than that turns a lesson sheet into a workbook.
 */
function drawDrill(cursor: Cursor, instruction: string, items: string[]): Cursor {
  const next = instruction
    ? wrapText(cursor, instruction, 9.8, 13.5, INK)
    : cursor;
  return numberedList({ ...next, y: next.y + 4 }, items, 18);
}

/** The numbered list itself, so the script's EXPLAIN column can reuse it. */
function numberedList(cursor: Cursor, items: string[], indent: number): Cursor {
  let next = cursor;
  for (const [index, item] of items.entries()) {
    const doc = next.doc;
    const layout = layoutText(doc, item, 9.8, CONTENT_WIDTH - indent);
    next = reserve(next, layoutLineCount(layout) * 13 + 6);
    setText(doc, 9.8, BRAND, true);
    doc.text(`${index + 1}.`, MARGIN.left, next.y);
    const y = drawTextLayout(doc, layout, MARGIN.left + indent, next.y, 9.8, 13, INK);
    next = { ...next, y: y + 6 };
  }
  return next;
}

/**
 * "Can you ... ?" — a self-assessment, drawn as empty boxes.
 *
 * The box is a 7pt stroked square, never a glyph. Roboto has 896 codepoints and
 * no U+2713/U+2717, and jsPDF drops an unmapped glyph silently, so a tick drawn
 * as text prints a blank gap — the same failure that emptied every grammar card.
 */
function drawChecklist(cursor: Cursor, items: string[]): Cursor {
  const BOX = 7;
  const INDENT = 15;
  const LEADING = 13;
  let next = { ...cursor, y: cursor.y + 2 };

  for (const item of items) {
    const doc = next.doc;
    setText(doc, 9.6, INK);
    const lines = doc.splitTextToSize(item, CONTENT_WIDTH - INDENT) as string[];
    // The square's top sits 6.4pt above the baseline so the box straddles the
    // line's cap height; its bottom stays inside the content area. After a
    // page break the baseline would be `MARGIN.top`, which puts the box inside
    // the header band — so the first row of a page is pushed down, not clamped.
    const HEADROOM = 8;
    next = reserve(next, lines.length * LEADING + 5 + HEADROOM);
    next = { ...next, y: Math.max(next.y, MARGIN.top + HEADROOM) };
    doc.setDrawColor(RULE.r, RULE.g, RULE.b);
    doc.setLineWidth(0.8);
    doc.rect(MARGIN.left, next.y - 6.4, BOX, BOX, "S");
    setText(doc, 9.6, INK);
    let y = next.y;
    for (const line of lines) {
      doc.text(line, MARGIN.left + INDENT, y);
      y += LEADING;
    }
    next = { ...next, y: y + 5 };
  }
  return next;
}

/**
 * The head of one stage of a learner-facing document.
 *
 * A heading, not a table: the old `stages` block had tutor and student columns,
 * which is the wrong voice once the sheet is the learner's own plan. The rule
 * above the stage is reserved together with the block and the row is pushed
 * down rather than the rule clamped onto its baseline — the same ordering rule
 * as the vocab table and the lesson plan, which is what stops a continuation
 * page printing a rule through its own first line.
 *
 * `objective` is optional in the type so a brief with no objective still
 * prints as just the numbered heading. Every authored trial lesson supplies
 * one, and the learner's task follows as a drill of its own.
 */
function drawStageBrief(
  cursor: Cursor,
  block: { index: number; name: string; minutes: number; objective?: string },
): Cursor {
  const doc = cursor.doc;
  const SQUARE = 15;
  const NAME_SIZE = 12;
  const NAME_LEADING = 14.5;
  const minutesText = `${block.minutes} min`;

  setText(doc, 8.6, MUTED);
  const minutesW = doc.getTextWidth(minutesText);
  const nameW = CONTENT_WIDTH - SQUARE - 8 - minutesW - 14;

  setText(doc, NAME_SIZE, INK, true);
  const nameLines = doc.splitTextToSize(block.name, nameW) as string[];
  let objectiveLines: string[] = [];
  if (block.objective?.trim()) {
    setText(doc, 9.2, MUTED);
    objectiveLines = doc.splitTextToSize(block.objective, CONTENT_WIDTH) as string[];
  }

  // The header is as tall as the taller of the name column and the square, so
  // the objective starts below whichever ends lower.
  const headerH = Math.max(nameLines.length * NAME_LEADING + 4, SQUARE + 3);
  const objectiveH = objectiveLines.length > 0 ? 11 + objectiveLines.length * 12.5 : 0;
  const total = headerH + objectiveH;

  let next = reserve(cursor, total + 8);
  // The rule sits 8pt above the first baseline; pushing the row down instead of
  // clamping the rule onto its baseline is what keeps a continuation page from
  // printing the rule through its own first line.
  if (next.y - 8 < MARGIN.top) next = { ...next, y: MARGIN.top + 8 };
  const ruleY = next.y - 8;
  doc.setDrawColor(RULE.r, RULE.g, RULE.b);
  doc.setLineWidth(0.5);
  doc.line(MARGIN.left, ruleY, PAGE.width - MARGIN.right, ruleY);

  const squareTop = next.y - 2;
  doc.setFillColor(BRAND.r, BRAND.g, BRAND.b);
  doc.rect(MARGIN.left, squareTop, SQUARE, SQUARE, "F");
  setText(doc, 9.5, WHITE, true);
  doc.text(String(block.index), MARGIN.left + SQUARE / 2, squareTop + 10.6, { align: "center" });

  const firstBaseline = squareTop + 11.2;
  setText(doc, NAME_SIZE, INK, true);
  let nameY = firstBaseline;
  for (const line of nameLines) {
    doc.text(line, MARGIN.left + SQUARE + 8, nameY);
    nameY += NAME_LEADING;
  }
  setText(doc, 8.6, MUTED);
  doc.text(minutesText, PAGE.width - MARGIN.right, firstBaseline, { align: "right" });

  let y = Math.max(nameY + 2, squareTop + SQUARE + 4);
  if (objectiveLines.length > 0) {
    y += 11;
    setText(doc, 9.2, MUTED);
    for (const line of objectiveLines) {
      doc.text(line, MARGIN.left, y);
      y += 12.5;
    }
    y -= 12.5;
  }
  return { ...next, y: y + 8 };
}

/** A tracked label with the text under it, and nothing above it on a new page. */
function drawScriptField(cursor: Cursor, label: string, text: string): Cursor {
  let next = reserve(cursor, 9 + 13.5);
  // The label's caps reach ~5.6pt above its baseline, so after a page break the
  // baseline has to clear the margin by that much or the label's top edge lands
  // in the header band.
  next = { ...next, y: Math.max(next.y, MARGIN.top + 6) };
  fieldLabel(next.doc, label, MARGIN.left, next.y);
  next = { ...next, y: next.y + 9 };
  next = wrapText(next, text, 9.8, 13.5, INK);
  return { ...next, y: next.y + 3 };
}

/** The plain arrow that joins a practice item to its answer. A path, not `→`. */
function drawArrow(doc: jsPDF, x: number, baseline: number): void {
  doc.setDrawColor(OK.r, OK.g, OK.b);
  doc.setLineWidth(0.7);
  const mid = baseline - 2.6;
  doc.line(x, mid, x + 8, mid);
  doc.line(x + 8, mid, x + 5.2, mid - 1.9);
  doc.line(x + 8, mid, x + 5.2, mid + 1.9);
}

/**
 * Drill items with the answer attached, for the tutor's own sheet.
 *
 * The answer sits on the last wrapped line after a drawn arrow so the tutor's
 * eye can travel from prompt to answer without leaving the line; when the
 * answer is too long to share the line it drops below the item instead of
 * running past the margin.
 */
function drawAnsweredItems(cursor: Cursor, items: string[], answers: string[]): Cursor {
  const INDENT = 18;
  const ARROW_W = 12;
  let next = cursor;

  for (const [index, item] of items.entries()) {
    const doc = next.doc;
    const answer = answers[index] ?? "";
    setText(doc, 9.8, OK, true);
    const answerW = doc.getTextWidth(answer);
    const avail = CONTENT_WIDTH - INDENT;
    // Only an answer that fits beside the prompt shares the line. A longer one
    // drops below the item: letting it run on prints past the right margin, and
    // letting it wrap inside the line box prints the answer's second line over
    // the item's first.
    const inline = answer.length > 0 && doc.getTextWidth(answer) <= avail * 0.42;
    setText(doc, 9.8, INK);
    const itemW = inline ? avail - answerW - ARROW_W : avail;
    const itemLayout = layoutText(doc, item, 9.8, itemW);
    // Measured before reserving, not after: a dropped answer can wrap to any
    // number of lines, and reserving one line then drawing three is how the
    // answer's last line lands in the bottom margin. `drawAnswers` solved the
    // same problem the same way.
    const answerLayout =
      answer.length > 0 && !inline ? layoutText(doc, answer, 9.8, avail, true) : null;

    // The arrow rides 4.5pt above its baseline. After a page break `reserve`
    // hands back `y === MARGIN.top`, so an item that lands first on a fresh page
    // puts the arrow inside the header band — a decoration *placed* there, not
    // one whose stroke merely reaches over the line. Same fix, same reason, as
    // the label headroom in `drawScriptField`.
    const HEADROOM = 6;
    next = reserve(
      next,
      (layoutLineCount(itemLayout) + (answerLayout ? layoutLineCount(answerLayout) : 0)) * 13 +
        4 +
        HEADROOM,
    );
    next = { ...next, y: Math.max(next.y, MARGIN.top + HEADROOM) };
    setText(doc, 9.8, BRAND, true);
    doc.text(`${index + 1}.`, MARGIN.left, next.y);

    let y = drawTextLayout(doc, itemLayout, MARGIN.left + INDENT, next.y, 9.8, 13, INK);
    let lastW = 0;
    if (itemLayout.rich) {
      const last = itemLayout.rich[itemLayout.rich.length - 1];
      lastW = last?.width ?? 0;
    } else {
      const last = itemLayout.plain[itemLayout.plain.length - 1] ?? "";
      setText(doc, 9.8, INK);
      lastW = doc.getTextWidth(last);
    }
    if (answer.length > 0) {
      if (inline) {
        const arrowX = MARGIN.left + INDENT + lastW + 4;
        drawArrow(doc, arrowX, y - 13);
        setText(doc, 9.8, OK, true);
        doc.text(answer, arrowX + ARROW_W - 4, y - 13);
      } else if (answerLayout) {
        y = drawTextLayout(doc, answerLayout, MARGIN.left + INDENT, y, 9.8, 13, OK, true);
      }
    }
    next = { ...next, y: y + 5 };
  }
  return next;
}

/**
 * The tutor's page: the only block that prints answers inline.
 *
 * Each field is labelled so the tutor can find "IF STUCK" mid-sentence without
 * reading the sheet. A script that outgrows the content area breaks to a new
 * page rather than shrinking: at 9.8pt the type is already the smallest a
 * tutor can read while talking.
 */
function drawScript(
  cursor: Cursor,
  block: {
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
  },
  keep?: KeepTogether,
): Cursor {
  let next = cursor;
  next = drawScriptField(next, "Say", `"${block.say}"`);
  next = drawScriptField(next, "Ask", block.ask);
  next = drawScriptField(next, "If stuck", block.ifStuck);

  next = reserve(next, 9 + 13.5);
  next = { ...next, y: Math.max(next.y, MARGIN.top + 6) };
  fieldLabel(next.doc, "Explain", MARGIN.left, next.y);
  next = { ...next, y: next.y + 9 };
  next = drawDrill(next, "", block.explain);

  // Keep Practice (label, worked example and answered items) together when it
  // fits a page: a live tutor should not turn a sheet mid-example, and the tail
  // on the next page used to be three orphaned lines.
  const practice = (start: Cursor): Cursor => {
    let p = drawScriptField(start, "Practice", block.practice.instruction);
    if (block.practice.example) {
      p = drawWorkedExample(p, block.practice.example, { label: "Example", indent: 10 });
    }
    return drawAnsweredItems(p, block.practice.items, block.practice.answers);
  };
  next = keep ? keep(next, practice) : practice(next);
  return { ...next, y: next.y + 2 };
}

function drawBlock(cursor: Cursor, block: Block, keep?: KeepTogether): Cursor {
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
    case "exercise": {
      const example = (block as { example?: WorkedExample }).example;
      const withExample = example
        ? drawWorkedExample(cursor, example, { label: "Worked example" })
        : cursor;
      return drawExercise(withExample, block.number, block as Block & { type: "exercise" });
    }
    case "objective":
      return drawObjective(cursor, block.text);
    case "workedExample":
      return drawWorkedExample(cursor, { item: block.item, answer: block.answer, why: block.why }, {
        label: block.label,
      });
    case "drill":
      return drawDrill(cursor, block.instruction, block.items);
    case "stageBrief":
      return drawStageBrief(cursor, block);
    case "checklist":
      return drawChecklist(cursor, block.items);
    case "script":
      return drawScript(cursor, block, keep);
    case "writing":
      return drawWriting(cursor, block.instruction, block.support, block.lines);
    case "answers":
      return drawAnswers(cursor, block.entries);
    case "pronunciation":
      return drawPronunciation(cursor, block.name, block.guidance, block.contrasts);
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

function installFonts(doc: jsPDF, fonts: { regular: string; bold: string }): void {
  doc.addFileToVFS("Roboto-Regular.ttf", fonts.regular);
  doc.addFileToVFS("Roboto-Bold.ttf", fonts.bold);
  doc.addFont("Roboto-Regular.ttf", PDF_FONT, "normal");
  doc.addFont("Roboto-Bold.ttf", PDF_FONT, "bold");
  doc.setFont(PDF_FONT, "normal");
}

/**
 * Build the PDF and return it as a Blob.
 *
 * `jsPDF` is imported dynamically at call time so its ~340 KB stays in its own
 * chunk and never delays the dashboard's first paint.
 *
 * Pagination keeps four units together when each fits on a page: a learner's
 * stage (its brief, worked example and drill), a tutor stage's Practice block
 * (label, worked example and answered items), a section heading with the note
 * or answer key it introduces, and the answer key with its model answer.
 * Without this a unit splits across pages and leaves a handful of lines alone
 * on a fresh sheet. Measuring by drawing the unit on a scratch document keeps
 * the height calculation in the same renderer that draws it — there is no
 * second set of spacing constants to drift.
 */
export async function renderPdf(document: ExportDoc): Promise<Blob> {
  const [{ jsPDF }, fonts] = await Promise.all([import("jspdf"), loadPdfFonts()]);

  const createDoc = () => {
    const next = new jsPDF({ unit: "pt", format: "a4", compress: true });
    installFonts(next, fonts);
    return next;
  };
  const doc = createDoc();

  const level = CEFR_META[document.meta.level];
  let cursor: Cursor = { doc, y: MARGIN.top, page: 1 };

  const fitsOnOnePage = (start: Cursor, draw: (from: Cursor) => Cursor): boolean => {
    const scratch = createDoc();
    draw({ doc: scratch, y: start.y, page: 1 });
    return scratch.getNumberOfPages() === 1;
  };
  const keepAt: KeepTogether = (start, draw) => {
    // If it does not fit in the remaining space but would fit on a fresh page,
    // start that fresh page before drawing it. A unit taller than a whole page
    // is left to split naturally.
    if (!fitsOnOnePage(start, draw) && fitsOnOnePage({ ...start, y: MARGIN.top }, draw)) {
      start.doc.addPage();
      return draw({ ...start, y: MARGIN.top, page: start.page + 1 });
    }
    return draw(start);
  };

  // Masthead: brand on the left, document kind on the right.
  setText(doc, 10, BRAND, true);
  doc.text(document.meta.brand.toUpperCase(), MARGIN.left, cursor.y);
  setText(doc, 8.6, MUTED);
  doc.text(`${document.meta.kind}  ·  ${document.meta.level} ${level.name}`, PAGE.width - MARGIN.right, cursor.y, {
    align: "right",
  });
  cursor = { ...cursor, y: cursor.y + 8 };
  cursor = horizontalRule(cursor);

  for (let index = 0; index < document.blocks.length; index += 1) {
    const block = document.blocks[index];
    const next = document.blocks[index + 1];

    // A learner's stage is one unit on paper: the numbered heading and its
    // objective, the worked example, and the drill the task introduces. Left
    // to flow, a stage heading can sit alone at the foot of a page or the
    // instruction can end one page while its numbered items start the next.
    if (block?.type === "stageBrief") {
      const example = next?.type === "workedExample" ? next : undefined;
      const drillAt = example ? index + 2 : index + 1;
      const drill = document.blocks[drillAt];
      if (drill?.type === "drill") {
        cursor = keepAt(cursor, (start) => {
          let unit = drawBlock(start, block);
          if (example) unit = drawBlock(unit, example);
          return drawBlock(unit, drill);
        });
        index = drillAt;
        continue;
      }
    }

    // A worked example belongs to the exercise printed under it; do not let a
    // page break land between the model and the question it models.
    if (block?.type === "workedExample" && next?.type === "exercise") {
      cursor = keepAt(cursor, (start) => drawBlock(drawBlock(start, block), next));
      index += 1;
      continue;
    }

    // "Write your own" is a heading and one ruled writing block: the support
    // words and lines belong under that heading, not on the next sheet.
    if (block?.type === "section" && next?.type === "writing") {
      cursor = keepAt(cursor, (start) => drawBlock(drawBlock(start, block), next));
      index += 1;
      continue;
    }

    if (block?.type === "section" && next?.type === "answers") {
      const model = document.blocks[index + 2];
      if (model?.type === "note") {
        // The key and its worked model answer are one marking unit: moving the
        // model alone to the next page can leave a three-line final sheet.
        cursor = keepAt(cursor, (start) =>
          drawBlock(drawBlock(drawBlock(start, block), next), model),
        );
        index += 2;
      } else {
        cursor = keepAt(cursor, (start) => drawBlock(drawBlock(start, block), next));
        index += 1;
      }
      continue;
    }
    if (block?.type === "section" && next?.type === "note") {
      cursor = keepAt(cursor, (start) => drawBlock(drawBlock(start, block), next));
      index += 1;
      continue;
    }
    if (block) cursor = drawBlock(cursor, block, keepAt);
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
