# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Motion, with Recharts for data charts and local-first browser storage. Chosen for a fast, offline-friendly local dashboard that ships the candidate's entrance test in the same bundle, whose data layer can be swapped to a local API later.

## Users

Independent English tutor (Mahmoud) running a one-to-one tutoring practice. The tutor uses this dashboard between and after lessons to see the business at a glance, prepare materials, log payments and sessions, follow up on trials, and keep every student moving along a CEFR pathway.

## Product Purpose

A single operating desk for an English tutoring practice: track students and their CEFR levels, next sessions, delivered hours, manual payments, trials given to non-converted leads, materials to prepare, and deterministic study plans generated from a short intake. Success means the tutor can answer "where does every student stand, what do I prepare next, and how is the practice doing?" in seconds.

## Positioning

Built around the English-tutor workflow rather than generic project management: CEFR pathways, weak/strong point evidence recorded per student, deterministic study-plan generation (A1/A2 → B2, B1/B2 → C1), a public CEFR placement test, trial-to-student conversion, lesson prep per student, and a manual payment ledger.

## Operating Context

- Local browser app on the tutor's computer; data persists in local storage.
- Sessions, payments and trials are logged manually; there is no payment gateway or calendar sync.
- The entrance test is built and live at `https://mahmoud0x01.github.io/lingua/exam`, served from this repository. The GitHub Actions build sets `VITE_EXAM_ONLY=true` and `VITE_BASE_PATH=/lingua/`, so that deployment serves only the test; run with `VITE_EXAM_ONLY` unset for the full dashboard (`.github/workflows/deploy.yml:47-51`, `src/App.tsx:18-31`).
- Its CEFR estimate is deterministic: a seeded paper of level-tagged questions graded in TypeScript, with no model and no network call at runtime (`src/lib/exam/scorer.ts:170-216`). The interface is Russian, the exam material is English. Listening uses bundled MP3 tracks and speaking uses the browser's `SpeechRecognition`.
- Graded results land in local storage and appear on `/exam-results`; the tutor can also type an intake by hand or import/export JSON. A locally generated API key is shown for a future HTTP intake, but no server endpoint exists today.
- The app seeds no domain records: a fresh install opens every surface at zero. (One installed UI library component, Kokonut's `metric-card`, ships a demo-data generator as a prop default; its only caller overrides it, so nothing renders.)

## Capabilities and Constraints

- Students: create/edit/delete, start and target CEFR level, status, hourly rate, goals, notes, next session, plan progress.
- Sessions: schedule, complete, cancel, track hours; feeds teaching hours, next-session fields and workload chart.
- Payments: manual ledger (student, amount, date, method, hours purchased, note); feeds earnings stats and charts; credit balance derived from purchased vs delivered hours.
- Trials: log trials for leads, mark delivered/converted/lost/follow-up, convert to student; surfaces trials given to non-converted leads and conversion rate.
- Materials: per-student prep items with status (to prepare / in progress / ready), type, date and link.
- Study plans: deterministic generator from start level, weekly hours and weak/strong points (typed in, imported, or preset from an existing student record); target is B2 for A1/A2 starts and C1 for B1/B2 starts. No model call.
- Trial lessons: one authored showcase lesson per CEFR level (A1–C2) in `src/lib/curriculum/lessons/`. A trial is **20 minutes** — the sample that wins the student, not the paid lesson; full 40-minute plan lessons are a separate, later deliverable. Each level produces **three A4 PDFs from one block tree** (`src/lib/curriculum/document.ts`): a **student lesson** (objectives, worked examples, drills, exercises, answer key at the back — readable alone, with no tutor present), a **tutor script** (the playbook and every stage's say/ask/ifStuck/explain verbatim, answers inline), and a generated **homework** worksheet (no answers). The tutor also has `/trial/:level`, an on-screen playbook for a shared call. The trial is reachable from the trial card and from `/materials?level=`, and it identifies itself as the trial in both places.
- Analytics: earnings, hours, students by level, trial conversion, and revenue mix across selectable date ranges.
- Data: JSON export/import, reset to an empty studio; localStorage state is validated on load and falls back to empty.
- Explicitly undecided/later: real backend/database, HTTP intake for exam results, hosted auth and multi-device sync.

## Brand Commitments

- Visual reference is pinned by the user: Figma Community "Project Management Dashboard" file `wI3SBpBo0zmzggy5O3AxSb` (node 6-362 / Dashboard frame 1:1634) — replicate its layout, palette, typography, density and vibe 1:1 while adapting content and components to the English-tutor domain.
- Required motion/component libraries: React Bits and Kokonut UI.
- Working product name: "Lingua" (placeholder brand wordmark in the sidebar).

## Evidence on Hand

- Figma export reference, metadata tree, 46 SVG assets and rendered frame screenshot: `/private/var/folders/bc/7g3sh_0x0832x1854tkgsflw0000gn/T/opencode/figma/` (reference only; not shipped).
- No real students, payments, testimonials or proof exist in the repository. No domain record is seeded: every record on screen was entered by the tutor or graded by the entrance test in this browser.

## Product Principles

1. Answer "what needs attention today?" before anything else.
2. Make manual logging take seconds; never hide a form behind more than one step.
3. Keep prep and plan evidence attached to each student.
4. Show money and time plainly; every total reconciles with its source rows.
5. Stay local-first and portable: exportable JSON, no silent lock-in.

## Accessibility & Inclusion

Keyboard-operable navigation and dialogs, visible focus states, labelled form controls, semantic tables and buttons, readable contrast, and reduced-motion support for decorative animation.
