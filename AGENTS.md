# AGENTS.md

## Project

MoneyWise is a Vite + React 19 + TypeScript single-page tracker for pocket money and savings. It has no backend or authentication; state persists in browser `localStorage` under `moneywise.v1`.

## Commands

- Install: `npm install`
- Dev server: `npm run dev -- --host 127.0.0.1 --port 5173`
- Build/type-check: `npm run build`
- Unit tests: `npm test`
- Lint: `npm run lint`
- Preview build: `npm run preview`

Run `npm run build`, `npm test`, and `npm run lint` after code changes. Add focused Vitest coverage for logic changes in `src/lib`.

## Architecture

- `src/App.tsx` owns state, navigation, dialogs, persistence, and mutations.
- `src/components/` contains presentation and interaction components.
- `src/lib/` contains pure date, money, finance, validation, insight, demo, and storage helpers.
- `src/data/categories.ts` is the source of category labels, colors, tints, and icons.
- `src/types.ts` defines the version-1 data schema and category/type unions.

## Conventions

- Keep TypeScript strict and use functional components with hooks.
- Put reusable calculations in `src/lib` and test them directly.
- Use `formatCurrency` / `formatSignedCurrency`; do not hand-format rupee amounts.
- A transaction category must belong to its entry type (`getCategoriesFor` / `isCategoryForType`).
- Preserve the `moneywise.v1` schema or add a migration before changing it.
- Dialogs rely on `Modal`'s `initialFocusRef` and prefixed remount keys. Do not reintroduce `setState` inside open/close effects.
- Keep the demo fictional and only seed it when storage is empty.
- Do not add a backend, login, or remote data sync without an explicit requirement.
- Do not add comments unless they explain non-obvious behavior.
- Oxlint is pinned to `1.94.0`: `1.96.0` crashes with SIGILL on this host. Test carefully before changing the pin.
