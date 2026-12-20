# Lingua — surface brief

Reference: Figma "Project Management Dashboard" node 6:362, copied at
`.impeccable/reference/dashboard.png`. Reproduce its **layout, colour, radii,
type scale and calm density** 1:1; the content is the Lingua tutoring domain.

## Composition contract

- Shell: black sidebar (260 px, collapsed 84 px), warm canvas `#EBDFD7`, no page-level
  background other than the canvas. The topbar owns the single `<h1>`; pages do not
  repeat a 32 px page title.
- Content width 1120 at 1440. Cards use `.card` (white at 34.1% over the canvas,
  radius 14, padding 18). Never use pure white large surfaces, opaque panels or
  purple/blue AI gradients. White is reserved for pills, controls and popovers.
- Page rhythm: `flex flex-col gap-5 lg:gap-[30px]`. Section titles 16 px/600
  (`.section-title`), numerals 22 px, body 13–14 px, labels 10–12 px. All numbers
  use `.tabular`.
- Controls: white pill h-34 radius 17 (`Dropdown`, filter pills), primary action is
  black pill; brand action is orange. Tables have a 12 px header row, 1 px rule at
  10% black, 44 px body rows, status pills 12 px radius 20, progress ring 32 px.
- Charts: black / brand orange / green `#1A932E` / amber `#DFA510` / red `#EE201C` /
  blue `#2B5CE6`; faint track `#06060614`; thin strokes, no chart junk, no grid
  heavier than 8% black.
- Motion: `AnimatedContent` for section reveals (trigger `scroll` below the fold,
  `mount` above), hover lift 1–2 px on cards, 150–250 ms, `useReducedMotion` respected
  by primitives. Never animate numbers or content on every state change.
- Avatars: tinted circles with initials (tints `#D398E7 #E89271 #70A1E5 #F0C274
  #9FD3A8 #F0A6A0 #C9B6F2 #8FD3CF`). Status colours are semantic only.

## Shared code (do not rewrite)

- `@/lib/store` — `useStore()` with all CRUD: students, sessions, payments, trials,
  materials, plans, settings, export/import/reset. LocalStorage persists automatically.
- `@/lib/selectors` — `dashboardMetrics`, `nextSessionFor`, `deliveredHours`,
  `studentBalanceHours`, `monthlySeries`, `trialSummary`, `materialCounts`, …
- `@/lib/format` — `fmtMoney`, `moneyParts`, `fmtDaySmart`, `fmtTime`, `fmtHours`,
  `fmtDay`, `addDays`, `toISODate`, `toLocalDateTime`, `pctChange`, `initials`,
  `firstName`, `downloadText`, `uid`, `clamp`.
- `@/lib/labels` — `STUDENT_STATUS_META`, `SESSION_STATUS_META`, `TRIAL_STATUS_META`,
  `MATERIAL_STATUS_META`, `PLAN_MODULE_STATUS_META`, `CEFR_META`, `PILL_TONE_HEX`,
  `SKILL_COLORS`, `AVATAR_TINTS`.
- `@/lib/plans` — `generatePlan`, `targetLevelFor`, `planProgress`, `planMarkdown`,
  `syncPlanProgress`, `parseListInput`.
- `@/components/ui/primitives` — `Card`, `StatusPill`, `CountBadge`, `Button`,
  `buttonClass`, `IconButton`, `IconTile`, `Avatar`, `Dropdown`, `Tabs`,
  `ProgressRing`, `LinearBar`, `FormField`, `PageHeader`, `EmptyState`,
  `ConfirmDialog`, `Modal`.
- `@/components/ui/ToastProvider` — `useToast()` → `promise(task, {loading,success,error})`
  and `notify(title, body)`.
- `@/components/reactbits/{CountUp,SpotlightCard,AnimatedContent}`.
- Installed Kokonut UI: `@/components/kokonutui/{metric-card,promise-toast,action-search-bar}`.

`Button` variants: primary (black), brand (orange), secondary (white), outline, ghost,
danger. Sizes sm (h-9), md (h-11), lg (h-12), icon.

`Modal` props: `open, onClose, title, description?, footer?, size?: sm|md|lg|xl`.

Forms: use `.field` inputs (`<input className="field">`, `<select className="field">`,
`<textarea className="field">`) inside `FormField`. Validate inline; keep create/edit
modals under 560 px wide.

## URL contract

Every page opens its primary create modal when `?new=1` is present (read with
`useSearchParams`, clear the param when the modal closes so refresh is clean).

## Domain content

Programmes: General English, Business English, Conversation, Exam prep (IELTS),
Kids & Teens. CEFR A1–C2. Students have start/current/target level, hourly rate,
weekly hours, goals, notes, weak/strong points, avatar tint, progress (synced to plan).
Sessions are 1 h lessons with topic + skill focus + status. Payments are manual package
logs (amount, method, hours purchased). Trials are leads with status
scheduled → completed (follow up) → converted | lost. Materials are per-student prep
tasks with due date and status todo → in_progress → ready. Study plans are generated
from an entrance-test intake (start level, weekly hours, weak/strong points) and map
A1/A2→B2, B1/B2→C1, C1/C2→C2, split into 2 modules per CEFR step.

## Quality floor

Keyboard reachable controls, labelled icon buttons, visible focus, no horizontal
overflow at 390 px, tables become stacked cards on mobile, empty states with a next
action, destructive actions behind `ConfirmDialog`, every write shows a toast, no
dead buttons. No new dependencies.
