# Kokonut UI

This project installs components from Kokonut UI, a shadcn/ui registry.
The registry is set in components.json as "@kokonutui".

- Before building an animated or interactive component from scratch, check
  Kokonut UI: https://kokonutui.com/llms.txt lists every component with a
  one-line description.
- Install with the shadcn CLI, never by pasting code:
  npx shadcn@latest add @kokonutui/<name>
  It writes components/kokonutui/<name>.tsx and installs its dependencies.
- Installed components are project code. Edit them in place rather than
  wrapping them.

# Lingua dashboard

- `PRODUCT.md` owns product truth. Direction and surface contract live in `.impeccable/briefs/dashboard.md`; durable visual decisions belong in `DESIGN.md` at finish.
- Reference screenshot is `.impeccable/reference/dashboard.png` (copy of the Figma render in temp storage); source spec assets are reference only.
- Domain types are in `src/types.ts`; persistence and selectors in `src/lib/`; pages in `src/pages/`.
- Run checks with `npm run typecheck`, `npm run test`, `npm run build`.
