# Repository Guidelines

## Project Structure & Module Organization
- Entry point `src/main.ts` boots the SPA and mounts `#app-root`.
- `src/app/` holds routing (`router.ts`), layout (`view-root.ts`), and page views (Home/ModuleList/ModuleHost/Error).
- `src/platform/` defines the contract (`PlatformApi.ts`, `ModuleMeta.ts`) and concrete helpers (`StorageImpl.ts`, `LoggerImpl.ts`, `UiImpl.ts`, `HttpImpl.ts`, `ModuleRegistry.ts`, `ModuleLoader.ts`, `PlatformApiFactory.ts`).
- `src/modules/**/` stores each hobby module. Every module must ship `module.json` and `index.ts` exporting `ModuleEntry(root, api)`.
- `src/shared/` keeps tiny DOM helpers and shared types; `public/` is for static assets (icons, cartridges, shaders).

## Build, Test, and Development Commands
- `npm install` — install dependencies (Vite + TypeScript toolchain).
- `npm run dev` — start Vite dev server with hot reload.
- `npm run build` — production bundle for deployment.
- `npm run preview` — serve the built output for a smoke check.
- `npm run test` — Vitest unit suite; add `--watch` during TDD.

## Coding Style & Naming Conventions
- TypeScript first; keep `tsconfig` strict; prefer interfaces for contracts.
- Indent with 2 spaces; single quotes; semicolons on; trailing commas for multi-line literals.
- File names: PascalCase pages, UpperCamel platform classes, kebab-case module folders/ids (`shader-ripples`, `tool-sat-solver`).
- `module.json` keys: `id`, `title`, `type`, `entry`; optional `description`, `tags`, `order`, `hidden`.
- Avoid DOM coupling inside modules; only interact through the provided `PlatformApi`.

## Testing Guidelines
- Unit tests live as `*.test.ts` or under `__tests__/`; prioritize platform utilities and pure module logic.
- Add lightweight DOM tests with `happy-dom` or `jsdom` when checking UI helpers.
- Smoke-test each module’s `ModuleEntry` renders without throwing; aim for solid platform coverage.

## Commit & Pull Request Guidelines
- Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`) to keep history searchable.
- Small, focused commits; avoid mixing platform and module changes in one commit.
- PRs should include summary, affected module IDs, screenshots/GIFs for UI changes, and test outputs (`npm run test`, `npm run build` when relevant).
- Link issues/tasks when available and note any follow-up TODOs explicitly.

## Security & Configuration Notes
- Keep secrets/cartridges out of `src`; inject via env or ignored local files.
- Local persistence uses `localStorage`; namespace keys as `{moduleId}:{key}` to avoid collisions.
- Sandbox external runtimes (PICO-8/TIC-80) and document CDN dependencies in README.
