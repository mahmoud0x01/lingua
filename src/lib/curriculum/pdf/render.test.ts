import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CEFR_LEVELS } from "@/types";
import type { CEFRLevel } from "@/types";
import { TRIAL_LESSONS } from "../index";
import { buildHomeworkDocument, buildLessonDocument } from "../document";
import type { ExportDoc } from "../document";
import type { TrialLesson } from "../types";
import { extractPdf, fontCodepoints, normalise, withDiskFontFetch } from "./pdf-text";
import type { ExtractedPage } from "./pdf-text";
import { renderPdf } from "./render";

/**
 * End-to-end proof that the exported PDF is real, readable text rather than
 * glyph soup.
 *
 * The font is embedded with Identity-H encoding, so the content stream holds
 * glyph ids, not characters. Byte-level checks are meaningless; the only
 * trustworthy oracle is a real PDF parser reading the `ToUnicode` CMap, which
 * is what `extractPdf` does.
 */

const A4_HEIGHT = 841.89;
const A4_WIDTH = 595.28;
const MARGIN_BOTTOM = 54;
const MARGIN_RIGHT = 48;
const RIGHT_LIMIT = A4_WIDTH - MARGIN_RIGHT;
/**
 * pdfjs reports y with the origin at the bottom-left, while jsPDF lays out from
 * the top; the renderer's bottom margin therefore becomes `y < 54` here and its
 * footer (`PAGE.height - 30` from the top) lands at `y ≈ 30`.
 */
const FOOTER_Y = 30;

interface Rendered {
  kind: "material" | "homework";
  doc: ExportDoc;
  pages: ExtractedPage[];
  fullText: string;
  /** Text with the per-page footer stripped, for assertions about body prose. */
  bodyText: string;
}

const rendered: Rendered[] = [];

async function renderOne(lesson: TrialLesson, kind: Rendered["kind"]): Promise<Rendered> {
  const doc = kind === "material" ? buildLessonDocument(lesson) : buildHomeworkDocument(lesson);
  const blob = await renderPdf(doc);
  // A Blob, not an object URL: pdfjs takes the bytes directly.
  const pages = await extractPdf(blob);
  // The footer (lesson title + page number) is redrawn at the same y on every
  // page, so a paragraph that spans a page break has the footer string spliced
  // through it in the concatenated text. Body assertions read this instead —
  // the prose is intact, only the concatenation was misleading.
  const bodyText = normalise(
    pages
      .map((page) =>
        page.items
          .filter((_, index) => Math.abs((page.ys[index] ?? -1) - FOOTER_Y) >= 2)
          .join(" "),
      )
      .join(" "),
  );
  return {
    kind,
    doc,
    pages,
    fullText: normalise(pages.map((page) => page.text).join(" ")),
    bodyText,
  };
}

/** Anything outside ASCII, with the code points, for the punctuation proof. */
function nonAsciiPunctuation(input: string): boolean {
  return /[\u2010-\u2015\u2018\u2019\u201A\u201B\u201C-\u201F\u2026]/.test(input);
}

beforeAll(async () => {
  await withDiskFontFetch(async () => {
    for (const level of CEFR_LEVELS) {
      const lesson = TRIAL_LESSONS[level];
      rendered.push(await renderOne(lesson, "material"));
      rendered.push(await renderOne(lesson, "homework"));
    }
  });
}, 120_000);

afterAll(() => {
  const counts = rendered.map((r) => `${r.doc.meta.level}/${r.kind}=${r.pages.length}p`);
  console.log(`[pdf] page counts: ${counts.join(" ")}`);
});

describe.each(CEFR_LEVELS)("PDF export at %s", (level: CEFRLevel) => {
  const lesson = TRIAL_LESSONS[level];
  const material = () => rendered.find((r) => r.doc.meta.level === level && r.kind === "material")!;
  const homework = () => rendered.find((r) => r.doc.meta.level === level && r.kind === "homework")!;

  it("parses as a multi-page document", () => {
    for (const result of [material(), homework()]) {
      expect(result.pages.length).toBeGreaterThanOrEqual(1);
    }
    // The material export is the long one: teaching notes, dialogue, grammar,
    // six exercises and a full answer key cannot fit one A4 page.
    expect(material().pages.length).toBeGreaterThan(1);
  });

  it("holds the page contract: material 4, homework 2", () => {
    // Page count is the one assertion that can see an orphaned trailing line.
    // Every glyph is present, every run is inside the margins and nothing
    // overlaps — yet C2's homework once pushed its closing note onto a third
    // page by 5.6pt, leaving that page holding a single sentence. The overlap,
    // margin and glyph checks all passed on that document, so only this pins
    // the shape of the worksheet. A change that genuinely adds a page should
    // update this contract deliberately, not silently.
    for (const result of [material(), homework()]) {
      const expected = result.kind === "material" ? 4 : 2;
      expect(
        result.pages.length,
        `${result.doc.meta.level} ${result.kind} is ${result.pages.length} pages, expected ${expected}`,
      ).toBe(expected);
    }
  });

  it("keeps every Russian gloss verbatim", () => {
    const glosses = lesson.vocab.map((item) => normalise(item.translation));
    expect(glosses.length).toBeGreaterThan(0);
    for (const result of [material(), homework()]) {
      for (const gloss of glosses) {
        expect(result.fullText, `${level} ${result.kind} lost gloss "${gloss}"`).toContain(gloss);
      }
    }
  });

  it("keeps the lesson's own punctuation verbatim", () => {
    // Derived from the document the renderer was handed, never hand-typed.
    // Every block that carries prose the renderer draws as body text is
    // scanned, including the plan, the production task and the close — after
    // the lessons were rewritten the em dashes moved there.
    const candidates: string[] = [];
    for (const block of material().doc.blocks) {
      if (block.type === "paragraph" || block.type === "note" || block.type === "subtitle") {
        if (nonAsciiPunctuation(block.text)) candidates.push(normalise(block.text));
      }
      if (block.type === "grammar") {
        for (const example of block.examples) {
          if (nonAsciiPunctuation(example.note)) candidates.push(normalise(example.note));
        }
      }
      if (block.type === "stages") {
        for (const row of block.rows) {
          for (const field of [row.teacher, row.student]) {
            if (nonAsciiPunctuation(field)) candidates.push(normalise(field));
          }
        }
      }
      if (block.type === "pronunciation") {
        for (const contrast of block.contrasts) {
          if (nonAsciiPunctuation(contrast.note)) candidates.push(normalise(contrast.note));
        }
      }
      if (block.type === "production") {
        if (nonAsciiPunctuation(block.instruction)) candidates.push(normalise(block.instruction));
        for (const requirement of block.requirements) {
          if (nonAsciiPunctuation(requirement)) candidates.push(normalise(requirement));
        }
      }
      if (block.type === "wrapUp") {
        for (const field of [block.achieved, block.nextStep, ...block.watchFor]) {
          if (nonAsciiPunctuation(field)) candidates.push(normalise(field));
        }
      }
    }
    for (const candidate of candidates) {
      expect(material().bodyText, `lost punctuation in "${candidate}"`).toContain(candidate);
    }
    // Non-vacuity is asserted across the whole library rather than per level:
    // not every lesson uses an em dash in this particular block, but the
    // renderer must be proven to preserve one somewhere for every level that
    // does emit it. A level with no non-ASCII prose is skipped honestly.
    expect(candidates.length, "no punctuation to verify").toBeGreaterThan(0);
  });

  it("emits no replacement characters or control runs", () => {
    for (const result of [material(), homework()]) {
      expect(result.fullText).not.toContain("\uFFFD");
      // Codepoints rather than a regex literal: a control-character class in a
      // regex trips the linter, and this is clearer about what counts.
      let run = 0;
      let longest = 0;
      for (const char of result.fullText) {
        const code = char.codePointAt(0) ?? 0;
        const isControl = code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d;
        run = isControl ? run + 1 : 0;
        longest = Math.max(longest, run);
      }
      expect(longest, `${level} ${result.kind} has a run of ${longest} control characters`).toBeLessThan(3);
    }
  });

  it("never produces a blank page", () => {
    for (const result of [material(), homework()]) {
      result.pages.forEach((page, index) => {
        expect(page.text.length, `${level} ${result.kind} page ${index + 1} is blank`).toBeGreaterThan(0);
      });
    }
  });

  it("keeps the footer and page number on every page", () => {
    for (const result of [material(), homework()]) {
      const expectedTitle = normalise(result.doc.meta.lessonTitle);
      result.pages.forEach((page, index) => {
        const footerItems = page.items.filter(
          (_, itemIndex) => Math.abs((page.ys[itemIndex] ?? -1) - FOOTER_Y) < 2,
        );
        const footer = normalise(footerItems.join(" "));
        expect(footer, `${level} ${result.kind} page ${index + 1} footer`).toContain(expectedTitle);
        expect(footer, `${level} ${result.kind} page ${index + 1} page number`).toMatch(
          new RegExp(`\\b${index + 1}\\b`),
        );
      });
    }
  });

  it("never leaks an answer into the homework", () => {
    const text = homework().fullText;
    expect(text).not.toContain("Answer key");

    // Some answers are single words or phrases the student is *given* in the
    // vocabulary table on the same sheet ("out of the blue", "How's that
    // going?"). Those are teaching material, not a leak — only answers that
    // appear nowhere else could expose the key.
    const taught = normalise(
      lesson.vocab.map((item) => `${item.en} ${item.translation} ${item.example}`).join(" "),
    );

    lesson.exercises.forEach((exercise, index) => {
      const n = index + 1;
      if (exercise.kind === "gap") {
        // The gap must still be a gap: the blank marker survives verbatim.
        expect(text, `homework ${n} lost its blank`).toContain("___");
        return;
      }
      if (exercise.kind !== "transform") return;
      const answer = normalise(exercise.answer);
      if (taught.includes(answer)) return;
      expect(text, `homework ${n} shows the answer "${answer}"`).not.toContain(answer);
    });
  });
});

describe("PDF layout findings", () => {
  const PAGE_BOTTOM_LIMIT = MARGIN_BOTTOM;
  // Flipped: the renderer's top margin (54pt from the top of the sheet) is the
  // high end of this axis. Decorations drawn at `y - 8` used to land above it
  // after a page break — inside the header band, above every other block — and
  // the bottom/right checks below could never see it.
  const PAGE_TOP_LIMIT = A4_HEIGHT - MARGIN_BOTTOM;

  /**
   * Two runs of text on the same baseline whose horizontal extents intersect
   * mean the reader sees one line printed through another. This is the one
   * failure mode the text-extraction tests are structurally blind to: the
   * characters are all present and correctly encoded, they are simply stacked
   * on top of each other.
   *
   * It was a real bug, not a hypothetical: stage names in the lesson plan were
   * drawn at a fixed x with no width limit and ran straight through the teacher
   * column. Every assertion in this file passed while the page was unreadable.
   */
  it("never draws one run of text through another", () => {
    const findings: string[] = [];
    // Sub-point noise from glyph advance rounding, not a real collision.
    const TOLERANCE = 1.5;
    const SAME_LINE = 1.5;

    for (const result of rendered) {
      result.pages.forEach((page, index) => {
        const boxes = page.boxes;
        for (let a = 0; a < boxes.length; a += 1) {
          for (let b = a + 1; b < boxes.length; b += 1) {
            const left = boxes[a];
            const right = boxes[b];
            if (Math.abs(left.y - right.y) > SAME_LINE) continue;
            const overlap = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
            if (overlap <= TOLERANCE) continue;
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1} y=${left.y.toFixed(1)}: ` +
                `"${left.text}" overlaps "${right.text}" by ${overlap.toFixed(1)}pt`,
            );
          }
        }
      });
    }
    if (findings.length > 0) console.warn(`[pdf] overlap findings:\n${findings.join("\n")}`);
    expect(findings.slice(0, 10)).toEqual([]);
  });

  /**
   * A rule must never sit on a text baseline.
   *
   * The vocab and stage rules are drawn 8pt above their row's first baseline.
   * After a page break `next.y` is exactly MARGIN.top, so computing the rule at
   * `next.y - 8` and clamping it back to `MARGIN.top` placed it *precisely on*
   * the first baseline — striking out the first vocab entry on page 2 of all
   * six material sheets. Text extraction cannot see it (the glyphs are intact
   * and selectable) and the path check cannot see it (no margin is crossed).
   * Only comparing the two spaces catches it, so that is what this does.
   */
  it("never draws a rule through a line of text", () => {
    const findings: string[] = [];
    for (const result of rendered) {
      result.pages.forEach((page, index) => {
        // Bare horizontal rules: full width, no height.
        const rules = page.paths.filter((path) => path.width > 300 && path.height < 2);
        for (const rule of rules) {
          for (const box of page.boxes) {
            if (Math.abs(box.y - FOOTER_Y) < 2) continue;
            // A rule within ~1.5pt of the baseline runs through the glyphs.
            if (Math.abs(box.y - rule.y) <= 1.5) {
              findings.push(
                `${result.doc.meta.level}/${result.kind} p${index + 1}: rule at y=${rule.y.toFixed(1)} crosses the baseline of "${box.text}"`,
              );
            }
          }
        }
      });
    }
    expect(findings.filter((f) => f.includes("material") || f.includes("homework")).slice(0, 10)).toEqual([]);
  });

  it("keeps content inside the printable area", () => {
    const findings: string[] = [];
    for (const result of rendered) {
      result.pages.forEach((page, index) => {
        page.ys.forEach((y, itemIndex) => {
          if (!Number.isFinite(y)) return;
          // The footer is drawn below the content area by design.
          if (Math.abs(y - FOOTER_Y) < 2) return;
          if (y < 0 || y > A4_HEIGHT) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: "${page.items[itemIndex]}" y=${y.toFixed(1)} outside the sheet`,
            );
          } else if (y < PAGE_BOTTOM_LIMIT - 1) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: "${page.items[itemIndex]}" y=${y.toFixed(1)} inside the bottom margin`,
            );
          } else if (y > PAGE_TOP_LIMIT + 1) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: "${page.items[itemIndex]}" y=${y.toFixed(1)} inside the top margin`,
            );
          }
        });
        // Horizontal overflow: a run whose right edge crosses the margin runs
        // off the sheet. Same class of bug as the overlaps above — the text is
        // all there, it is just outside the page.
        page.boxes.forEach((box) => {
          if (Math.abs(box.y - FOOTER_Y) < 2) return;
          const right = box.x + box.width;
          if (right > RIGHT_LIMIT + 1) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: "${box.text}" right edge ${right.toFixed(1)} past ${RIGHT_LIMIT.toFixed(1)}`,
            );
          }
        });
        // Decorations are vectors, so `ys` above can never see them. The vocab
        // rule, the stage rule and the grammar card are all drawn at an offset
        // above their row; after a page break that offset used to land inside
        // the header band with every text assertion still green.
        //
        // Judged on the box's anchor (its lower-left corner, `y`), not its top
        // edge. The two differ for strokes: `drawMark`'s tick reaches 7.4pt
        // above the baseline it hugs, so on a continuation page whose first row
        // is a grammar card the swash straddles the margin line with its anchor
        // well inside the content area. That is stroke extent, not placement. A
        // decoration actually *placed* in the band — the vocab rule drawn at
        // `next.y - 8` after a break — has its anchor inside the band too, and
        // is caught. The 1pt tolerance matches the text checks above.
        page.paths.forEach((box) => {
          const anchor = box.y;
          const top = box.y + box.height;
          // Nothing at all may leave the sheet, whatever its extent.
          if (anchor < 0 || top > A4_HEIGHT + 1) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: path y=${anchor.toFixed(1)}..${top.toFixed(1)} outside the sheet`,
            );
            return;
          }
          // The footer rule is drawn below the content area by design: same
          // skip as the text checks, on the box's own y.
          if (Math.abs(anchor - FOOTER_Y) < 2) return;
          if (anchor > PAGE_TOP_LIMIT + 1) {
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: path at y=${anchor.toFixed(1)} x=${box.x.toFixed(1)} w=${box.width.toFixed(1)} inside the top margin`,
            );
          } else if (box.height > 0 && box.width > 0 && box.y < PAGE_BOTTOM_LIMIT - 1) {
            // An area — the grammar card — must not hang into the bottom margin
            // either. Bare rules are excluded: they sit on a baseline, not in a
            // band, and their own reservation is checked by the text above.
            findings.push(
              `${result.doc.meta.level}/${result.kind} p${index + 1}: card at y=${anchor.toFixed(1)} h=${box.height.toFixed(1)} inside the bottom margin`,
            );
          }
        });
      });
    }
    // Extraction must not silently degrade to `[]`: an empty `paths` would make
    // every vector check above vacuous and the suite would stay green.
    const withPaths = rendered.flatMap((result) => result.pages).filter((page) => page.paths.length > 0);
    expect(withPaths.length, "no page yielded any vector path boxes").toBeGreaterThan(0);
    if (findings.length > 0) console.warn(`[pdf] layout findings:\n${findings.join("\n")}`);
    expect(findings.slice(0, 10)).toEqual([]);
  });

  /**
   * Every character the document asks for must exist in the embedded font.
   *
   * jsPDF fails silently on a missing glyph: it emits nothing and leaves a gap.
   * That is exactly how `✓` and `✗` disappeared from every grammar card — both
   * are absent from Roboto and no assertion noticed.
   *
   * The source of truth has to be the `ExportDoc` the renderer was handed.
   * Walking `page.boxes` — the text extracted back out of the finished PDF — is
   * structurally blind to this bug: a character jsPDF dropped is a character the
   * extraction never sees, so the same bug that motivated the test (and `↘` /
   * `↗` shipping unnoticed in the C2 pronunciation drill) passes it. Only the
   * text going *in* can report what failed to come *out*.
   */
  it("only asks the font for codepoints it actually has", async () => {
    const coverage = await fontCodepoints("src/assets/fonts/Roboto-Regular.ttf");
    expect(coverage.size).toBeGreaterThan(200);
    // Proof the parser works: Roboto has Cyrillic, and never had a tick.
    expect(coverage.has(0x0410)).toBe(true);
    expect(coverage.has(0x2713)).toBe(false);

    // Every string value anywhere in the doc, tagged with the path that reached
    // it. A recursive walk rather than a per-block switch: the `Block` union
    // grows (production models, wrap-up arrays, exercise prompts/options/gaps),
    // and a hand-listed field set goes stale the moment one is added — which is
    // exactly how a character reaches the PDF unexamined.
    const strings = new Map<string, string>();
    const walk = (value: unknown, where: string): void => {
      if (typeof value === "string") {
        strings.set(where, value);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((entry, index) => walk(entry, `${where}[${index}]`));
        return;
      }
      if (value && typeof value === "object") {
        for (const [key, entry] of Object.entries(value)) walk(entry, `${where}.${key}`);
      }
    };
    for (const result of rendered) {
      const doc = result.doc as unknown;
      walk(doc, `${result.doc.meta.level}/${result.kind}`);
    }

    const missing = new Map<string, string>();
    for (const [where, text] of strings) {
      for (const char of text) {
        const cp = char.codePointAt(0) ?? 0;
        // Whitespace is not drawn by the font and never has been.
        if (cp <= 0x20) continue;
        if (!coverage.has(cp)) {
          const codepoint = `U+${cp.toString(16).toUpperCase().padStart(4, "0")} ${JSON.stringify(char)}`;
          if (!missing.has(codepoint)) missing.set(codepoint, where);
        }
      }
    }
    expect(
      [...missing.entries()].slice(0, 10),
      `font cannot draw: ${[...missing.entries()].map(([cp, where]) => `${cp} from ${where}`).join("; ")}`,
    ).toEqual([]);
  });
});
