# KTNK Lab (WebLab)

Single-page hobby lab platform that hosts multiple module types (shader, tool, twine, console, proof, game, note) behind a common shell and PlatformApi.

## Project Layout

- `src/main.ts` — boot + router wiring
- `src/app/` — layout (`view-root.ts`), router, pages (Home/ModuleList/ModuleHost/Error), shared styles
- `src/platform/` — PlatformApi types + implementations (storage/logger/ui/http), module registry/loader
- `src/modules/**/` — individual modules, each with `module.json` + `index.ts` exporting `ModuleEntry(root, api)`
- `src/shared/` — small DOM helpers
- `public/` — static assets (favicon, etc.)

## Scripts

- `npm install` — install deps
- `npm run dev` — start Vite dev server
- `npm run build` — typecheck then build
- `npm run preview` — preview built output
- `npm run test` — Vitest placeholder (no suites yet)

## Adding Modules

1. Create `src/modules/<id>/module.json` with required fields (`id`, `title`, `type`, `entry`; optional `description`, `tags`, `order`, `hidden`).
2. Implement `index.ts` exporting `ModuleEntry(root, api)`; use `api.storage` for state, `api.ui` helpers for canvas/editor/control panels, and `api.log` for instrumentation.
3. The registry (`import.meta.glob`) picks it up automatically; it appears on the module list unless `hidden` is true.

## Platform Notes

- Storage is namespaced per module via `{moduleId}:{key}` on `localStorage`.
- UI helpers provide basic canvas, textarea-based code editor, and control panel containers; swap in richer widgets later without changing module contracts.
- Module loading is dynamic with error fallback so one module failure does not break navigation.

## Status

Initial scaffold complete with sample modules for each type and passing `npm run build`. Extend with tests and richer module UIs as needed.
