/**
 * Live alignment for the speaking section.
 *
 * The candidate reads a fixed paragraph, so the words they were meant to say
 * are known. As the recogniser streams a partial transcript I mark which words
 * of the paragraph have already come back, in order. This is what lets the
 * screen show, word by word, what landed and what did not — without waiting for
 * the recording to finish and without a model.
 */

const CLEAN = /[^a-z\s']/g;

export function normaliseWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(CLEAN, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Indexes of `expected` that appear, in order, inside `said`.
 *
 * Uses the same longest-common-subsequence walk as the final scorer, so the
 * highlight the candidate watches and the score they receive can never
 * disagree — the live view is a preview of the real measurement, not a
 * different approximation.
 */
export function alignedIndexes(expected: string[], said: string[]): Set<number> {
  const matched = new Set<number>();
  if (expected.length === 0 || said.length === 0) return matched;

  const table: number[][] = Array.from({ length: expected.length + 1 }, () =>
    new Array<number>(said.length + 1).fill(0),
  );
  for (let i = 1; i <= expected.length; i += 1) {
    for (let j = 1; j <= said.length; j += 1) {
      table[i][j] =
        expected[i - 1] === said[j - 1]
          ? table[i - 1][j - 1] + 1
          : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }

  // Walk back from the corner, recording every diagonal step.
  let i = expected.length;
  let j = said.length;
  while (i > 0 && j > 0) {
    if (expected[i - 1] === said[j - 1]) {
      matched.add(i - 1);
      i -= 1;
      j -= 1;
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return matched;
}

/** 0–1 progress for the live meter, weighted the way the final score is. */
export function liveRecall(expected: string[], matched: number): number {
  if (expected.length === 0) return 0;
  return Math.max(0, Math.min(1, matched / expected.length));
}
