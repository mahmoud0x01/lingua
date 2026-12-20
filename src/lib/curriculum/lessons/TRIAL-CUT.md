# Trial lesson cut: 45 minutes down to 20

Every level currently carries ~45 minutes of content. The **trial lesson is 20
minutes**. The 40-minute lessons are a separate, later deliverable and are not
in this repo yet.

Your job: cut **one** level file to the 20-minute trial shape below. Do not
touch any other file.

## The shape (hard)

| | target |
|---|---|
| `durationMin` | exactly `20` |
| `stages` | **5** stages (4 is also legal, 6 is not) |
| stage minutes | sum to **exactly 20** |
| `vocab` | **9** items (8–10 accepted) |
| `dialogue.lines` | **8** lines, 2 speakers (6–10 accepted) |
| `exercises` | exactly **4**, across **at least 3 different kinds** |
| `grammar.examples` | 2–3 |
| `pronunciation.contrasts` | exactly **3** (3–4 accepted) |

Suggested stage minutes, adjust sensibly if your level needs it:

1. Warm-up — 3
2. Vocabulary — 4
3. Dialogue / listening — 3
4. Grammar or core point — 6
5. Production — 4

Sum = 20. **Do not** pad a stage to reuse old content; cut instead.

## What to cut, in order

1. **Merge** two stages that teach the same thing (e.g. "controlled practice" +
   "worksheet" usually collapse into the production stage).
2. **Delete** the pronunciation stage as a *separate* stage; keep
   `lesson.pronunciation` as a field, it is not a timed stage.
3. **Trim** vocab to the 9 items that actually get used in the dialogue or the
   exercises. Delete items that appear nowhere.
4. **Trim** the dialogue to 8 lines that carry the target language.
5. **Cut** exercises 5 and 6. Keep the four that span the most kinds.

Never cut to reach a number if the result stops teaching the point. If a level
genuinely cannot fit 5 stages, use 4 and say so in your report.

## What must survive the cut, unchanged in quality

- Every stage keeps `script.say`, `script.ask`, `script.ifStuck`,
  `script.explain` (2–4 points, each >30 chars) and `script.practice`
  (`instruction`, 3–5 `items`, `answers` with **exactly the same length and
  index as items**).
- `script.ask` ends with exactly one `?`.
- `script.ifStuck` differs from `script.say`.
- No string in the speakable layer may contain "the student".
- `playbook.opening` / `closing` / `correction` / `onScreen` (2–4 items).
  **Change any mention of the trial's own length to twenty / 20.** The one
  exception is a closing that contrasts the trial with the **forty-minute paid
  lesson** — that is the honest upsell and it stays (see `b1.ts` closing). A
  trial that calls itself forty-five minutes is the bug; a trial that names the
  price of the next lesson is the pitch.
- `production.instruction`, `production.writtenInstruction`,
  `production.requirements`, `production.model` — model may be shortened.
- `wrapUp.achieved`, `nextStep`, `watchFor` (2+).
- `focus`, `promise`, `title` — unchanged unless they promise 45 minutes.

## Register, per level

Keep the level's existing voice. Cut volume, not difficulty:
**A1** beginner-polite, short sentences. **A2** everyday, concrete.
**B1** conversational competence. **B2** natural adult, dense.
**C1** precise, idiomatic. **C2** connotation and register, no "simple".

## Do not introduce

Arrows (→), IPA symbols, `✓`/`✗`, emoji, or any non-ASCII except the Russian
`translation` glosses. Roboto has no glyph for them and the PDF drops them
silently.

## Definition of done

1. `npx tsc -b` — report errors from **your** file only (others may be broken).
2. `npx vitest run src/lib/curriculum/lessons.test.ts -t "<LEVEL>"` — report pass/fail.
3. Report: stage count, minutes sum, vocab count, exercise kinds, and confirm
   "forty-five" appears nowhere.

Under 200 words. No code blocks.
