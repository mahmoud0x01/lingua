# Design decisions

The durable visual contract. Every rule is checkable in the current source; line
numbers are as the files stand. A change that breaks one is a design change and
needs the rule edited here first.

## Palette and tokens

The single source of colour tokens is the `@theme` block in `src/index.css:4-33`.
Nothing else defines a token.

| Token | Value | Role |
| --- | --- | --- |
| `--color-canvas` | `#ebdfd7` | page background, set once on `body` (`src/index.css:44`) |
| `--color-ink` | `#060606` | text, sidebar, primary button |
| `--color-ink-soft` | `#292d32` | secondary dark text |
| `--color-muted` / `--color-muted-2` | `#797979` / `#9a9a9a` | hints, captions |
| `--color-brand` | `#e65f2b` | brand accents, focus ring, active nav |
| `--color-ok` | `#1a932e` | success |
| `--color-warn` / `--color-warn-arc` | `#dfa510` / `#e5ae21` | caution, gauge arc |
| `--color-danger` | `#ee201c` | destructive, errors |
| `--color-info` | `#2b5ce6` | informational, count badges |
| `--color-plum` `--color-clay` `--color-sky` `--color-butter` | `#d398e7` `#e89271` `#70a1e5` `#f0c274` | avatar / tag tints |
| `--color-cream` | `#f2eae5` | warm near-white surfaces |

Rules:

- Four tokens are declared but not referenced by any `var()`; know which case you
  are in before reaching for one:
  - `--color-muted-2` (`#9a9a9a`) and `--color-cream` (`#f2eae5`) appear nowhere
    else. They are genuinely spare, and are the intended home for the next
    secondary mute and warm surface.
  - `--color-ink-soft` (`#292d32`) and `--color-warn-arc` (`#e5ae21`) are *not*
    referenced by name, but their exact values are hard-coded as literals
    (`src/components/layout/Topbar.tsx:288,292`; `src/lib/labels.ts:25`,
    `src/pages/Dashboard.tsx:834`). Those literals are the drift to fix, not the
    proof the token is unused.
- New colours go in `@theme`, never inline. The exceptions are JS constants that
  a library consumes as strings: status pills (`src/lib/labels.ts:13-30`) and
  Recharts strokes (`src/pages/Analytics.tsx:330`).
- Large surfaces stay translucent white at 34.1%: `.card` is
  `rgb(255 255 255 / 0.341)` (`src/index.css:126-129`), the orbit stat core uses
  the same value (`src/index.css:391`). Solid white is for pills, controls,
  dropdowns and modals only.
- The sidebar is ink, not canvas: `bg-[#060606]` (`src/components/layout/Sidebar.tsx:87`).

## Tailwind configuration

There is no `tailwind.config.js` and there must not be one. Tailwind v4 is
configured through `@tailwindcss/vite` (`vite.config.ts:2,15`) plus the `@theme`
block loaded by `@import "tailwindcss"` (`src/index.css:1`); a JS config file
does nothing.

## No dark mode

The app ships one theme. There is no `custom-variant dark`, no `dark` class
toggled on `<html>` or `<body>`, and no theme switch (`src/index.css` defines no
`dark` variant; the only `documentElement` writes are `lang` in
`src/pages/Exam.tsx:75-78` and the intro tempo in `src/main.tsx:16`).

Consequence: `dark:` utilities inside installed Kokonut components are dead
code, for example `src/components/kokonutui/metric-card.tsx:40` and
`src/components/kokonutui/promise-toast.tsx:356`. Do not fight them with
`[&_.dark\\:bg-x]` selector overrides — those match nothing and produce a CSS
build warning. One such override was removed from
`src/components/layout/CommandPalette.tsx:132`. If a component needs a colour
change, edit its light-theme class.

## Typography

- Plus Jakarta Sans (variable, `@fontsource-variable/plus-jakarta-sans`) is the
  only UI face (`src/index.css:2,5`). Body is 14px/500 with `.005em` tracking
  (`src/index.css:47-50`); headings are 700 at `-0.01em` (`src/index.css:56-63`).
- Scale in practice: `.page-title` 32/700, `.section-title` 16/600,
  `.card-title` 22/600, `.eyebrow` 10/700 uppercase (`src/index.css:206-233`).
- Numbers always carry `.tabular` (`src/index.css:237-239`) so columns of money
  and hours align.
- One `<h1>` per page. Inside the shell the topbar owns it
  (`src/components/layout/Topbar.tsx:170`) and pages use `h2.card-title` for their
  section heading (`src/pages/Trials.tsx:167`, `src/pages/Students.tsx:161`). The
  public exam route renders outside the shell and supplies its own `h1`
  (`src/pages/Exam.tsx:229`).
- PDF typography is a separate system; see "PDF typography" below.

## Shell, density, radii

- Fixed sidebar at 260px, collapsed 84px (`src/components/layout/Sidebar.tsx:194-195`);
  content column capped at 1180px (`src/components/layout/AppShell.tsx:49`) on
  the canvas background (`AppShell.tsx:36`). No page adds its own background.
- Radius tokens: `--radius-card` 14, `--radius-pill` 17, `--radius-panel` 24
  (`src/index.css:25-27`). Only `--radius-card` is consumed by a class
  (`src/index.css:128`); pill and panel radii appear as literal `rounded-[17px]`
  and `rounded-[24px]` in components. Prefer the token when touching those.
- Cards are the `Card` primitive — `className="card"` plus caller classes
  (`src/components/ui/primitives.tsx:24-26`) — with 18px padding
  (`src/pages/Payments.tsx:604`).
- Stat rows are a two-column grid that becomes four at `xl`:
  `grid-cols-2 ... xl:grid-cols-4` (`src/pages/Students.tsx:182`), each tile a
  `Card` with label, one large tabular number and a hint line
  (`src/pages/Payments.tsx:602-609`). The dashboard's key numbers use the same
  2/4 rhythm with orbit stat cards (`src/pages/Dashboard.tsx:256`).
- Controls: white pills at `rounded-[17px]`, primary action ink, brand action
  orange (`src/components/ui/primitives.tsx:81-87`).

## Motion

- The motion library is `motion` (React). Entrances use `AnimatedContent` with
  a `scroll | mount` trigger (`src/components/reactbits/AnimatedContent.tsx:31`).
- Decorative motion must be reduce-safe. Four independent guards exist and all
  are load-bearing: the component checks `prefers-reduced-motion` at mount
  (`AnimatedContent.tsx:98`), primitives read `useReducedMotion`
  (`src/components/ui/primitives.tsx:487,548`), the command palette branches its
  variants on it (`src/components/layout/CommandPalette.tsx:128`), and
  `src/index.css:314-322,358-363,365-374` collapse every animation and
  transition when the media query matches.
- Intro animations use `animation-fill-mode: backwards`, never `forwards` or
  `both`; a forward fill keeps finished layers composited for the life of the
  page (`src/index.css:288-297`). JS strips the class once the last frame lands.
- Do not animate content or numbers on every state change. Cockpit data is
  read, not performed.

## Accessibility floor

- Visible focus: 2px brand outline, 2px offset (`src/index.css:80-83`).
- Icon-only controls carry `aria-label` (`src/components/ui/primitives.tsx:128,314,432`);
  progress rings expose their percentage (`primitives.tsx:498`).
- Real table semantics where a table is a table
  (`src/pages/Calendar.tsx:275-282`); buttons are `button`.
- Empty surfaces use `EmptyState` with a title, a line of context and a next
  action (`src/components/ui/primitives.tsx:640-670`).

## PDF typography — a different world

Exports are A4 `jspdf` documents (`src/lib/curriculum/pdf/render.ts:15`). Two
constraints are silent failures, not errors, so they are recorded here:

1. **Unmapped glyphs vanish.** Roboto's cmap holds 896 codepoints and has no
   `✓` U+2713, `✗` U+2717, arrows, or IPA extension characters such as `ʃ`
   U+0283. `jspdf` drops an unmapped glyph without complaint and leaves a blank
   gap — and reading the finished PDF back cannot see it, because the dropped
   character never appears in the extracted text. So `render.test.ts` walks
   every string in every `ExportDoc` and fails on any codepoint missing from
   the bundled font's cmap; marks and checkboxes are vector strokes and rects
   (`drawMark`, `drawChecklist`), never glyphs. Authored inline `**phrase**`
   emphasis is rendered as Roboto Bold spans in the PDF (`wrapInline`,
   `drawInlineLine`) and as `<RichText>` in `LessonSheet`, never printed as
   asterisks; no other Markdown is supported.
2. **The font must be static TTF.** `jspdf`'s built-in Helvetica is WinAnsi-only
   and silently corrupts Cyrillic, so Identity-H with `addFileToVFS`/`addFont`
   is the only correct path. `jspdf` embeds TTF only — no CFF/OTTO, no variable
   fonts — which is why the PDF ships static Roboto files (`src/assets/fonts/`,
   noted at `src/assets/fonts/README.md:11`) while the UI uses a variable face
   supplied by `@fontsource-variable` (`src/lib/curriculum/pdf/fonts.ts:7-15`).
   The fonts are fetched at export time so their weight stays out of first paint.

Document text stays selectable: nothing in the renderer rasterises.

## One renderer, three audiences

The student handout, the tutor script and the homework are the same block tree
(`src/lib/curriculum/document.ts`) drawn by one renderer through a single
`switch` and one download path (`render.ts`). They cannot drift into different
layouts, and a layout fix lands in all three at once. Rendering each document
straight to `jsPDF` would fork the typography the first time either changed.

The split is by **audience, not by content**. All three read the same
`TrialLesson`; what differs is which fields each builder is allowed to print:

| Document | Reader | What it may print | Answers |
|---|---|---|---|
| Student handout | the learner, alone | learner-authored fields only: `objective`, `stage.objective`, `studentTask`, the stage practice example and its items, each exercise's example, `selfCheck` | key at the back only |
| Tutor script | the tutor, no screen | `say`, `ask`, `ifStuck`, `explain`, `practice` + answers | inline, beside each item |
| Homework | the learner, after the call | none of the script | none at all |

The student handout's stage content is exactly the learner-authored fields. The
old third-person `teacher` / `student` stage notes were removed from the schema,
so there is no tutor field left to fall back to: a stage with no learner field
still omits its drill rather than borrowing `script.practice.instruction`
("I ask a question, you answer out loud"), and a lesson with no learner fields
omits the "Work through the lesson" section entirely. The graceful-degradation
tests in `blocks.test.ts` cover both cases.

This is the correction that mattered. The document users called "material" was
the tutor's run-sheet with an answer key on it, and the tutor's speakable layer
had **zero** hits in either the builders or the renderer — so the printed
handout carried section titles, tutor directives ("write two or three sentences
on the board") and answers, and taught nothing. A learner reading it alone met
its first worked example at the moment it was solved for them.

The rule that keeps the two apart is asserted rather than trusted:
`blocks.test.ts` and `document.test.ts` search the student document's serialised
blocks for every tutor-voiced field — `say`, `ask`, `ifStuck`, each `explain`
point and `practice.instruction` (`blocks.test.ts` also checks
`practice.answers`) — and forbid any `script` block outright. All six authored
lessons now carry every learner field, asserted by `lessons.test.ts`. A field
being tutor-voiced is not a style preference here — it is a leak, and the test
is what makes it one.

Pagination obeys one rule worth stating: **decorations move the row, they are
never clamped onto it.** A page break resets the cursor to `MARGIN.top`, and the
vocab and stage rules are drawn 8pt above the first baseline. Clamping that
offset back to `MARGIN.top` put the rule exactly on the baseline — a line struck
through the first entry on page 2 of all six material sheets. Push the row down
instead (`drawVocabTable`, `drawStageBrief`). Text extraction cannot see this
and neither can the margin check, because both spaces are individually valid;
`render.test.ts` compares the two directly.

The stage row applies the same rule to its own layout. `drawStageBrief` wraps a
long stage name, so the objective begins below whichever ends lower: the wrapped
name column or the numbered square. The rule above the stage is always pushed
below the top margin after a page break, never clamped onto the line it would
strike. The rule-through-text assertion is what proves it.

Units are also kept together across a page break. `keepAt` / `fitsOnOnePage` in
`renderPdf` measure a composite by drawing it on a scratch document, so the
height comes from the same renderer that will draw it. The composites are: a
learner stage (`stageBrief` + optional `workedExample` + `drill`), a
`workedExample` + the following `exercise`, a `section` + `writing` block, a
`section` + `note`, a `section` + `answers` (+ the following `note`), and a
tutor script's Practice sub-block. A unit that fits nowhere but a page of its
own moves there; a unit taller than a page is left to split naturally.

The same headroom applies to the tutor script's practice answers. The arrow that
joins a prompt to its answer is drawn 2.6pt **above** the baseline, so an item
that lands first on a fresh page — where `reserve` hands back `y === MARGIN.top`
— put the arrow inside the header band. `drawAnsweredItems` reserves 6pt of
headroom and pushes the row down by it rather than clamping the arrow onto the
line. A vector decoration that rides above its text needs headroom exactly as a
rule drawn above it does.

## Empty states are intentional zeros

The empty state is a real return value, not a default that was never touched:
`createEmptyState` returns every collection as `[]`
(`src/lib/initialState.ts:30-46`), and `loadState` validates persisted state
before use (`src/lib/store.tsx:102-127`). No domain record is seeded anywhere.

One installed component carries demo data of its own: Kokonut's `metric-card`
has a `demoData()` generator used as a prop default
(`src/components/kokonutui/metric-card.tsx:417-418`). Its only caller passes both
props explicitly (`src/pages/Analytics.tsx:388-397`), so nothing renders — but the
generator is a live trap for the next caller. Pass `data` and `events`.

- No `NaN`, `Infinity`, `Invalid Date` or `undefined` may reach the screen.
  Formatters always produce a unit (`src/lib/format.ts:150-177`), and
  `pctChange` returns `null` instead of dividing by zero
  (`src/lib/format.ts:202-205`).
- An empty surface shows `0` with its unit plus a sentence of context, or an
  `EmptyState` with the action that fills it — never a blank region and never a
  fabricated record.

## The teach sheet is shared, so answers are closed

`LessonSheet` is read on a screen the student can see. Every answer on it —
exercise answers, the match key, the production model answer, each stage's
practice key — sits behind a collapsed `<details>`, never printed beside its own
prompt (`src/components/curriculum/LessonSheet.tsx:220,388,492`). An answer
next to a prompt is not a tutor aid; it ends the exercise before the student has
attempted it.

The summaries read "Show answer" / "Show key". Two consequences worth keeping:
`<details>` closes by default with no state, so nothing is open on first render;
and the summary is styled `uppercase`, so any text assertion against it must be
case-insensitive.

The learner's own copy is the **Lesson PDF** — `buildStudentLessonDocument`,
whose answer key is its own last section (`src/lib/curriculum/document.ts:254`).
It is the same block tree and the same renderer as this sheet, but the audience
rule is what keeps the answer out of the working pages: the key is one block at
the end, and the tutor-voiced fields are not in the tree at all. The homework
worksheet is the third document: no answers of any kind.
