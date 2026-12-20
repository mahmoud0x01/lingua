import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Test-only helpers: turn a rendered PDF Blob into text we can assert on.
 *
 * Deliberately outside the production path. `render.ts` must keep working in a
 * browser with a real `fetch`; here in node we provide that `fetch` ourselves so
 * `loadPdfFonts()` stays untouched.
 */

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

/** Resolve a Vite `?url` asset reference to a real path on disk. */
export function assetPath(url: string): string {
  if (url.startsWith("file://")) return fileURLToPath(url);
  if (url.startsWith("/")) return path.resolve(projectRoot, `.${url}`);
  return path.resolve(projectRoot, url);
}

/**
 * Serve font fetches from disk for the duration of `run`, then restore whatever
 * was there before. Narrow on purpose: only URLs that look like a `.ttf` asset
 * resolve, everything else goes to the previous implementation.
 */
export async function withDiskFontFetch<T>(run: () => Promise<T>): Promise<T> {
  const previous = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!/\.ttf(?:$|\?|\/)/.test(url)) return previous(input);
    const bytes = await readFile(assetPath(url));
    return new Response(bytes, { status: 200, headers: { "content-type": "font/ttf" } });
  }) as typeof fetch;
  try {
    return await run();
  } finally {
    globalThis.fetch = previous;
  }
}

/**
 * An axis-aligned bounding box of a drawn path.
 *
 * Coordinate space: **PDF user space, origin at the bottom-left of the sheet,
 * y increasing upwards** — the same space pdfjs reports text in, and therefore
 * the same space as `ys` and `boxes` above.
 *
 * The flip is the whole reason this type is documented at all. jsPDF lays out
 * from the top of the sheet while pdfjs hands text back flipped, so a baseline
 * the renderer draws 54pt from the top is reported by `ys` at `787.89` on A4.
 * Paths keep the content stream's own CTM and nothing else, so they land on the
 * same axis as the text: high `y` is near the *top* of the page, where
 * `render.ts`'s `MARGIN.top` sits, and a rule drawn inside that margin shows up
 * as `y > A4_HEIGHT - MARGIN.top`.
 *
 * `x`, `y` are the lower-left corner and `width`/`height` are extents. A single
 * stroke such as a horizontal rule has `height === 0`, which is expected: a rule
 * occupies a line, not an area.
 */
export interface PathBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExtractedPage {
  /** All text items joined with a space, whitespace collapsed. */
  text: string;
  /** Raw item strings, useful for locating a fragment. */
  items: string[];
  /** y coordinate of every text item (PDF space, origin bottom-left). */
  ys: number[];
  /** Horizontal extent of every item, for the overlap check. */
  boxes: { text: string; x: number; y: number; width: number }[];
  /**
   * Bounding box of every drawn path segment: rules, rounded rectangles, the
   * tick/cross strokes, underlines — anything the page paints as vectors.
   *
   * Invisible to `items`/`ys`/`boxes`, which is exactly why a decoration drawn
   * inside the top margin after a page break used to slip past every assertion.
   * One box per emitted path *segment sequence* (a path with several subpaths in
   * one paint operator yields one box covering all of it).
   */
  paths: PathBox[];
}

/** Draw path opcodes, as packed into the `constructPath` argument. */
const DRAW_MOVE_TO = 0;
const DRAW_LINE_TO = 1;
const DRAW_CURVE_TO = 2;
const DRAW_QUADRATIC_CURVE_TO = 3;
const DRAW_CLOSE_PATH = 4;

/** Matrix helpers, in the `[a, b, c, d, e, f]` order the PDF spec uses. */
type Matrix = number[];

/** Content streams start with the identity CTM, as does every `q`. */
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/**
 * Apply a matrix to a point. Duplicated from `Util.transform`'s semantics so a
 * `number` tuple stays a `number` tuple rather than pdfjs's `any[]`.
 */
function applyMatrix(m: Matrix, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function multiply(m1: Matrix, m2: Matrix): Matrix {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function toMatrix(input: unknown): Matrix | null {
  if (!input || typeof input !== "object" || !("length" in input)) return null;
  const values = Array.from(input as ArrayLike<unknown>, Number);
  return values.length === 6 && values.every(Number.isFinite) ? values : null;
}

/**
 * Accumulates the extents of every point a page paints, transformed by the
 * current transformation matrix (CTM) of the content stream.
 */
class PathCollector {
  #ctm: Matrix = IDENTITY;
  #stack: Matrix[] = [];
  #minX = 0;
  #minY = 0;
  #maxX = 0;
  #maxY = 0;
  #open = false;
  readonly boxes: PathBox[] = [];

  save(): void {
    this.#stack.push(this.#ctm);
  }

  restore(): void {
    // An unbalanced `Q` is invalid PDF; ignoring it is friendlier than throwing.
    this.#ctm = this.#stack.pop() ?? this.#ctm;
  }

  transform(matrix: Matrix): void {
    this.#ctm = multiply(matrix, this.#ctm);
  }

  point(x: number, y: number): void {
    const [px, py] = applyMatrix(this.#ctm, x, y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return;
    if (!this.#open) {
      this.#open = true;
      this.#minX = this.#maxX = px;
      this.#minY = this.#maxY = py;
      return;
    }
    this.#minX = Math.min(this.#minX, px);
    this.#maxX = Math.max(this.#maxX, px);
    this.#minY = Math.min(this.#minY, py);
    this.#maxY = Math.max(this.#maxY, py);
  }

  /** A rectangle is four corners; the CTM may rotate or flip them. */
  rect(x: number, y: number, width: number, height: number): void {
    this.point(x, y);
    this.point(x + width, y);
    this.point(x + width, y + height);
    this.point(x, y + height);
  }

  /** Close out the path the last paint operator wrote into a box. */
  flush(): void {
    if (!this.#open) return;
    const x = Math.min(this.#minX, this.#maxX);
    const y = Math.min(this.#minY, this.#maxY);
    const width = Math.abs(this.#maxX - this.#minX);
    const height = Math.abs(this.#maxY - this.#minY);
    // A degenerate segment is a line, not an area — keep it, a rule in the top
    // margin is exactly the bug this is here to see. But drop NaN/Infinity.
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(width) && Number.isFinite(height)) {
      this.boxes.push({ x, y, width, height });
    }
    this.#open = false;
  }
}

/**
 * Walk one packed `constructPath` payload (`DrawOPS` opcodes followed by their
 * arguments) into the collector. A payload that stops mid-instruction, or holds
 * an opcode we do not know, is skipped rather than trusted.
 */
function collectDrawOps(collector: PathCollector, payload: ArrayLike<unknown> | null | undefined): void {
  if (!payload) return;
  const data = Array.from(payload, Number);
  const take = (index: number): number | null => {
    const value = data[index];
    return Number.isFinite(value) ? value : null;
  };
  let i = 0;
  while (i < data.length) {
    const op = data[i];
    i += 1;
    if (op === DRAW_MOVE_TO || op === DRAW_LINE_TO) {
      const x = take(i);
      const y = take(i + 1);
      if (x === null || y === null) return;
      collector.point(x, y);
      i += 2;
    } else if (op === DRAW_CURVE_TO) {
      // Three control/anchor pairs; the box of the control polygon contains the
      // curve, which is tight enough for a margin check.
      for (let n = 0; n < 3; n += 1) {
        const x = take(i);
        const y = take(i + 1);
        if (x === null || y === null) return;
        collector.point(x, y);
        i += 2;
      }
    } else if (op === DRAW_QUADRATIC_CURVE_TO) {
      for (let n = 0; n < 2; n += 1) {
        const x = take(i);
        const y = take(i + 1);
        if (x === null || y === null) return;
        collector.point(x, y);
        i += 2;
      }
    } else if (op === DRAW_CLOSE_PATH) {
      // The close segment returns to the subpath start, which is already in.
    } else {
      // Unknown opcode: we cannot know how many arguments to skip, so stop
      // rather than misread the rest of the buffer.
      return;
    }
  }
}

/** The only slice of a pdfjs page this file needs for geometry. */
interface OperatorPage {
  getOperatorList(): Promise<{ fnArray: ArrayLike<number>; argsArray: ArrayLike<unknown> }>;
}

/** The subset of `pdfjs.OPS` we interpret. */
interface OpCodes {
  save: number;
  restore: number;
  transform: number;
  moveTo: number;
  lineTo: number;
  curveTo: number;
  curveTo2: number;
  curveTo3: number;
  rectangle: number;
  constructPath: number;
}

/**
 * Read the vector decorations off a page.
 *
 * The arguments come back untyped (`any[]`), so every op is arity-checked
 * before its slots are read; a mismatch skips that op instead of throwing.
 */
async function extractPaths(page: OperatorPage, OPS: OpCodes): Promise<PathBox[]> {
  const collector = new PathCollector();
  const ops = await page.getOperatorList();

  for (let index = 0; index < ops.fnArray.length; index += 1) {
    const fn = ops.fnArray[index];
    const args = (ops.argsArray[index] ?? []) as unknown[];

    if (fn === OPS.save) {
      collector.save();
    } else if (fn === OPS.restore) {
      collector.restore();
    } else if (fn === OPS.transform) {
      const matrix = toMatrix(args[0]);
      if (matrix) collector.transform(matrix);
    } else if (fn === OPS.moveTo) {
      if (args.length >= 2) collector.point(Number(args[0]), Number(args[1]));
    } else if (fn === OPS.lineTo) {
      if (args.length >= 2) collector.point(Number(args[0]), Number(args[1]));
    } else if (fn === OPS.curveTo) {
      if (args.length >= 6) {
        collector.point(Number(args[0]), Number(args[1]));
        collector.point(Number(args[2]), Number(args[3]));
        collector.point(Number(args[4]), Number(args[5]));
      }
    } else if (fn === OPS.curveTo2) {
      if (args.length >= 4) {
        collector.point(Number(args[0]), Number(args[1]));
        collector.point(Number(args[2]), Number(args[3]));
      }
    } else if (fn === OPS.curveTo3) {
      if (args.length >= 6) {
        collector.point(Number(args[0]), Number(args[1]));
        collector.point(Number(args[2]), Number(args[3]));
      }
    } else if (fn === OPS.rectangle) {
      if (args.length >= 4) {
        collector.rect(Number(args[0]), Number(args[1]), Number(args[2]), Number(args[3]));
      }
    } else if (fn === OPS.constructPath) {
      // pdfjs ≥ 5 packs every stroked/filled path into one op:
      // `[paintOp, [Float32Array | null], minMax | null]`.
      const payload = (args[1] as unknown[] | undefined)?.[0];
      collectDrawOps(collector, payload as ArrayLike<unknown> | null | undefined);
      collector.flush();
    }
    // Everything else (text, images, colour, state) is irrelevant here and is
    // deliberately skipped.
  }
  collector.flush();
  return collector.boxes;
}

export async function extractPdf(blob: Blob): Promise<ExtractedPage[]> {
  const data = new Uint8Array(await blob.arrayBuffer());
  // The legacy build is the one that runs in node without a DOM.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "pdfjs-dist/legacy/build/pdf.worker.mjs";

  const loadingTask = pdfjs.getDocument({
    data,
    // No canvas anywhere: we ask for text and the drawing operators only.
    useWorkerFetch: false,
    useSystemFonts: false,
  });
  const doc = await loadingTask.promise;

  const pages: ExtractedPage[] = [];
  try {
    for (let index = 1; index <= doc.numPages; index += 1) {
      const page = await doc.getPage(index);
      // Paths are read in raw PDF user space — origin bottom-left, y up — which
      // is the space `ys` and `boxes` already come back in (see the flip note on
      // `PathBox`). Do *not* prepend `getViewport().transform` here: that matrix
      // flips the axis, which would leave paths pointing the opposite way to the
      // text they sit under and put every rule at `841.89 - y`.
      const paths = await extractPaths(page as unknown as OperatorPage, pdfjs.OPS as unknown as OpCodes);
      const content = await page.getTextContent();
      const items: string[] = [];
      const ys: number[] = [];
      const boxes: { text: string; x: number; y: number; width: number }[] = [];
      for (const entry of content.items) {
        if (!("str" in entry)) continue;
        items.push(entry.str);
        if ("transform" in entry && Array.isArray(entry.transform)) {
          const x = Number(entry.transform[4]);
          const y = Number(entry.transform[5]);
          ys.push(y);
          const width = Number(("width" in entry ? entry.width : 0) ?? 0);
          if (entry.str.trim()) boxes.push({ text: entry.str, x, y, width });
        }
      }
      pages.push({
        text: items.join(" ").replace(/\s+/g, " ").trim(),
        items,
        ys,
        boxes,
        paths,
      });
      page.cleanup();
    }
    return pages;
  } finally {
    await loadingTask.destroy();
  }
}

export function normalise(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

/**
 * Codepoints a TrueType font actually maps, read straight from its `cmap`.
 *
 * jsPDF does not warn when asked to draw a glyph the embedded font does not
 * have — it emits nothing and leaves a gap. That is how `✓` (U+2713) and `✗`
 * (U+2717), which are absent from Roboto, silently vanished from every grammar
 * card. Only the font's own cmap can tell us the truth.
 */
export async function fontCodepoints(ttfPath: string): Promise<Set<number>> {
  const buf = await readFile(assetPath(ttfPath));
  const numTables = buf.readUInt16BE(4);
  let cmapOffset = 0;
  for (let i = 0; i < numTables; i += 1) {
    const record = 12 + i * 16;
    if (buf.toString("ascii", record, record + 4) === "cmap") {
      cmapOffset = buf.readUInt32BE(record + 8);
    }
  }
  if (cmapOffset === 0) throw new Error(`no cmap in ${ttfPath}`);

  // Prefer a full-Unicode subtable (format 12) over the BMP one (format 4).
  const subtableCount = buf.readUInt16BE(cmapOffset + 2);
  let best = 0;
  for (let i = 0; i < subtableCount; i += 1) {
    const record = cmapOffset + 4 + i * 8;
    const platform = buf.readUInt16BE(record);
    const encoding = buf.readUInt16BE(record + 2);
    const sub = cmapOffset + buf.readUInt32BE(record + 4);
    const format = buf.readUInt16BE(sub);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode) continue;
    if (format === 12 || (format === 4 && buf.readUInt16BE(best) !== 12)) best = sub;
  }

  const set = new Set<number>();
  const format = buf.readUInt16BE(best);
  if (format === 12) {
    const groups = buf.readUInt32BE(best + 12);
    for (let g = 0; g < groups; g += 1) {
      const at = best + 16 + g * 12;
      const start = buf.readUInt32BE(at);
      const end = buf.readUInt32BE(at + 4);
      for (let cp = start; cp <= end; cp += 1) set.add(cp);
    }
    return set;
  }
  if (format !== 4) throw new Error(`unsupported cmap format ${format} in ${ttfPath}`);

  const segCountX2 = buf.readUInt16BE(best + 6);
  const endAt = best + 14;
  const startAt = endAt + segCountX2 + 2;
  const deltaAt = startAt + segCountX2;
  const rangeAt = deltaAt + segCountX2;
  for (let s = 0; s < segCountX2; s += 2) {
    const end = buf.readUInt16BE(endAt + s);
    const start = buf.readUInt16BE(startAt + s);
    const delta = buf.readInt16BE(deltaAt + s);
    const rangeOffset = buf.readUInt16BE(rangeAt + s);
    if (start === 0xffff) continue;
    for (let cp = start; cp <= end; cp += 1) {
      if (rangeOffset === 0) {
        set.add((cp + delta) & 0xffff);
      } else {
        const glyphAt = rangeAt + s + rangeOffset + (cp - start) * 2;
        if (glyphAt + 1 >= buf.length) continue;
        const glyph = buf.readUInt16BE(glyphAt);
        if (glyph !== 0) set.add((glyph + delta) & 0xffff);
      }
    }
  }
  return set;
}
