# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Motion, with Recharts for data charts and local-first browser storage. Chosen for a fast, offline-friendly local dashboard whose data layer can be swapped to a local API when the separate entrance-test app ships.

## Users

Independent English tutor (Mahmoud) running a one-to-one tutoring practice. The tutor uses this dashboard between and after lessons to see the business at a glance, prepare materials, log payments and sessions, follow up on trials, and keep every student moving along a CEFR pathway.

## Product Purpose

A single operating desk for an English tutoring practice: track students and their CEFR levels, next sessions, delivered hours, manual payments, trials given to non-converted leads, materials to prepare, and automatically generated study plans from entrance-test results. Success means the tutor can answer "where does every student stand, what do I prepare next, and how is the practice doing?" in seconds.

## Positioning

Built around the English-tutor workflow rather than generic project management: CEFR pathways, weak/strong point evidence from an entrance test, deterministic study-plan generation (A1/A2 → B2, B1/B2 → C1), trial-to-student conversion, lesson prep per student, and a manual payment ledger.

## Operating Context

- Local browser app on the tutor's computer; data persists in local storage.
- Sessions, payments and trials are logged manually; there is no payment gateway or calendar sync.
- A separate entrance-test app is planned for later. It will evaluate a student with OpenAI, store weak/strong points in a local database, and the dashboard will fetch results via an API key to generate the study plan. For now the dashboard accepts manual entry and JSON import of entrance-test results, and exposes a locally generated API key for that integration.
- Seed data is illustrative demo content, not real student records.

## Capabilities and Constraints

- Students: create/edit/delete, start and target CEFR level, status, hourly rate, goals, notes, next session, plan progress.
- Sessions: schedule, complete, cancel, track hours; feeds teaching hours, next-session fields and workload chart.
- Payments: manual ledger (student, amount, date, method, hours purchased, note); feeds earnings stats and charts; credit balance derived from purchased vs delivered hours.
- Trials: log trials for leads, mark delivered/converted/lost/follow-up, convert to student; surfaces trials given to non-converted leads and conversion rate.
- Materials: per-student prep items with status (to prepare / in progress / ready), type, date and link.
- Study plans: deterministic generator from start level, weekly hours and entrance-test strengths/weaknesses; target is B2 for A1/A2 starts and C1 for B1/B2 starts.
- Analytics: earnings, hours, students by level, trial conversion, and revenue mix across selectable date ranges.
- Data: JSON export/import, reset demo data; generated API key for future entrance-test sync.
- Explicitly undecided/later: real backend/database, OpenAI evaluation, hosted auth and multi-device sync.

## Brand Commitments

- Visual reference is pinned by the user: Figma Community "Project Management Dashboard" file `wI3SBpBo0zmzggy5O3AxSb` (node 6-362 / Dashboard frame 1:1634) — replicate its layout, palette, typography, density and vibe 1:1 while adapting content and components to the English-tutor domain.
- Required motion/component libraries: React Bits and Kokonut UI.
- Working product name: "Lingua" (placeholder brand wordmark in the sidebar).

## Evidence on Hand

- Figma export reference, metadata tree, 46 SVG assets and rendered frame screenshot: `/private/var/folders/bc/7g3sh_0x0832x1854tkgsflw0000gn/T/opencode/figma/` (reference only; not shipped).
- No real students, payments, testimonials or proof exist in the repository. All seeded records are synthetic and labelled as demo data.

## Product Principles

1. Answer "what needs attention today?" before anything else.
2. Make manual logging take seconds; never hide a form behind more than one step.
3. Keep prep and plan evidence attached to each student.
4. Show money and time plainly; every total reconciles with its source rows.
5. Stay local-first and portable: exportable JSON, no silent lock-in.

## Accessibility & Inclusion

Keyboard-operable navigation and dialogs, visible focus states, labelled form controls, semantic tables and buttons, readable contrast, and reduced-motion support for decorative animation.
