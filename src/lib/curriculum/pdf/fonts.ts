import robotoRegularUrl from "@/assets/fonts/Roboto-Regular.ttf?url";
import robotoBoldUrl from "@/assets/fonts/Roboto-Bold.ttf?url";

/**
 * Font loading for PDF export.
 *
 * jsPDF ships Helvetica bound to WinAnsiEncoding, which has no Cyrillic at all —
 * it does not throw, it silently substitutes, so Russian vocab glosses would
 * render as punctuation soup. Embedding a real TrueType font with Identity-H
 * encoding is the only correct path, and jsPDF can only embed *static* TTFs
 * (its parser has no CFF/OTTO support and no variable-font support).
 *
 * The font is fetched at export time rather than inlined, so ~160 KB of binary
 * never enters the app bundle and never blocks first paint.
 */

export const PDF_FONT = "Roboto";

/**
 * The cache holds the *pending* promise, not the finished strings.
 *
 * Caching the resolved value only helps the *second* call, and only once the
 * first has finished: two exports started in the same tick (the material and
 * homework buttons, or a double click) both saw an empty cache and each pulled
 * ~170 KB of TTF per weight. A promise is available the instant the first call
 * begins, so every concurrent caller awaits the same two fetches.
 */
let cached: Promise<{ regular: string; bold: string }> | null = null;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  // Chunked because spreading a 160 KB array into `String.fromCharCode` blows
  // the argument limit on some engines.
  const chunkSize = 0x8000;
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function fetchAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load the PDF font (${response.status}).`);
  }
  return toBase64(await response.arrayBuffer());
}

/**
 * Load and cache both weights. Called once per export; the second call reuses
 * the base64 so exporting material and homework back to back fetches nothing.
 *
 * A rejection clears the cache: caching a failed fetch would turn one dropped
 * connection into "PDF export is broken until you reload the tab", because
 * every later export would await the same rejected promise.
 */
export async function loadPdfFonts(): Promise<{ regular: string; bold: string }> {
  if (!cached) {
    cached = Promise.all([fetchAsBase64(robotoRegularUrl), fetchAsBase64(robotoBoldUrl)]).then(
      ([regular, bold]) => ({ regular, bold }),
    );
    // `catch` on the shared promise would resolve it for everyone; rethrow after
    // clearing so each caller sees its own rejection and the next one retries.
    cached.catch(() => {
      cached = null;
    });
  }
  return cached;
}
