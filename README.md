# MoneyWise

MoneyWise is an offline-first pocket money and savings tracker built for the IAIB 2026 project. It runs entirely in the browser, starts with a fictional demo, and stores every change in `localStorage`.

![MoneyWise desktop dashboard](docs/desktop-overview.png)

## Features

- **Track money in and out** with date, amount, category, and an optional note.
- **Review saved history** with text search, type/category/date filters, inline totals, edit, and delete.
- **See the whole picture** with balance, income, expenses, weekly spending, a category donut chart, and recent activity.
- **Plan a savings goal** with a target amount, deadline, daily target, pace check, and 25/50/75/100% milestones.
- **Get smart alerts** for the daily saving plan, the biggest spending category, week-on-week spending, no-spend streaks, and goal pace.
- **Use it on phone or laptop** with a responsive sidebar/bottom navigation layout, keyboard-friendly dialogs, and reduced-motion support.

| Desktop dashboard                     | Phone dashboard                     | Add entry on phone                             |
| ------------------------------------- | ----------------------------------- | ---------------------------------------------- |
| ![Desktop](docs/desktop-overview.png) | ![Mobile](docs/mobile-overview.png) | ![Mobile add entry](docs/mobile-add-entry.png) |

## Run Locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173/`.

## Scripts

| Command           | Purpose                                              |
| ----------------- | ---------------------------------------------------- |
| `npm run dev`     | Start the Vite development server.                   |
| `npm run build`   | Type-check with TypeScript and build for production. |
| `npm test`        | Run the Vitest unit suite.                           |
| `npm run lint`    | Run Oxlint.                                          |
| `npm run preview` | Serve the production build locally.                  |

## Data and Privacy

- There is no account, backend, analytics, or network sync.
- Data is saved under the `moneywise.v1` key in the browser's local storage.
- A first visit creates fictional sample entries and a sample goal. Use **Start fresh** to remove them and begin with an empty tracker.
- Clearing site data or using **Start fresh** permanently removes the stored tracker.
- The goal treats `income - expenses` as the amount saved. Negative balances count as zero savings.

## Calculation Rules

- **Balance** = all recorded income minus all recorded expenses.
- **This week** means the last 7 calendar days, including today and the 6 days before.
- **Daily target** = remaining goal amount divided by days left, rounded up. An overdue goal asks for the full remainder.
- **Savings pace** compares current savings with an even pace from the goal start date to its deadline.
- Currency uses Indian rupee formatting through `Intl.NumberFormat('en-IN')`.

## Project Structure

```text
src/
  components/     Dashboard, history, goal, dialogs, charts, and shared UI
  data/           Category metadata and icons
  lib/            Date, money, finance, insights, validation, demo, and storage logic
  App.tsx         Application state, persistence, navigation, and actions
  styles.css      Full responsive visual system
```

Finance, date, validation, insight, demo, and storage logic is covered by Vitest tests next to the source modules.





### Tools used

#### AI-assisted creation

The project was built with the `opencode` coding agent.

Exact AI stack:

- **Provider/model:** `opencode` provider with model  `big-pickle`
  
#### AI tool inventory

| Tool                    | Version                                           | Evidence                                                                        |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------- |
| OpenCode CLI            | `1.18.35`                                         | `~/.opencode/bin/opencode`; launched by `o`; three project sessions             |
| OpenCode provider/model | `opencode` / `big-pickle`                         | Every assistant message; log lines `llm.provider=opencode llm.model=big-pickle` |
| OpenCode agents         | `orchestrator`, `build`, `frontend`, `compaction` | Message `agent` fields; agent definitions in `~/.config/opencode/agents`        |
| `ui-review` command     | repo-managed                                      | Task input `command=ui-review`, `subagent_type=frontend`                        |
| Context7 MCP            | remote                                            | 3 library resolutions and 3 docs queries                                        |
| Playwright MCP          | `0.0.76`                                          | 60 browser tool calls; Nix store path `playwright-mcp-0.0.76`                   |

#### AI tools invoked during the build

Counts from the build and UI-review sessions, excluding this documentation session:

| Tool                                  | Calls | Use                                                                                                          |
| ------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------ |
| `bash`                                | 153   | Scaffolding, npm installs, file creation via heredocs, builds, tests, lint, dev/preview servers, git commits |
| `edit`                                | 107   | Targeted source changes                                                                                      |
| `read`                                | 85    | Reading source and configuration                                                                             |
| `write`                               | 7     | Creating new files                                                                                           |
| `glob`                                | 3     | File discovery                                                                                               |
| `skill`                               | 10    | Loading design/review/accessibility skill instructions                                                       |
| `todowrite`                           | 3     | Task tracking                                                                                                |
| `task`                                | 1     | Spawning the `@frontend` review subagent                                                                     |
| `playwright_browser_run_code_unsafe`  | 21    | Scripted browser checks, localStorage resets, screenshots, responsive checks                                 |
| `playwright_browser_navigate`         | 8     | Opening the dev and preview servers                                                                          |
| `playwright_browser_console_messages` | 8     | Checking browser console output                                                                              |
| `playwright_browser_snapshot`         | 7     | Accessibility/page snapshots                                                                                 |
| `playwright_browser_evaluate`         | 7     | In-page assertions                                                                                           |
| `playwright_browser_resize`           | 7     | Responsive viewport checks                                                                                   |
| `playwright_browser_take_screenshot`  | 2     | Capturing screenshots                                                                                        |
| `context7_resolve-library-id`         | 3     | Looking up React, Vite, and lucide-react                                                                     |
| `context7_query-docs`                 | 3     | Reading `/reactjs/react.dev`, `/vitejs/vite`, and `/websites/lucide_dev_guide`                               |

#### MCP servers

| MCP server | Type   | Command/URL                    | Version        | Calls |
| ---------- | ------ | ------------------------------ | -------------- | ----- |
| Context7   | remote | `https://mcp.context7.com/mcp` | remote service | 6     |
| Playwright | local  | `playwright-mcp`               | `0.0.76`       | 60    |

The Playwright total is `47` calls in the build session and `13` in the review session.
Context7 was used only in the build session.

**Context7 lookups:**

| Library      | Resolution query                                                                       | Documentation query                                                                             |
| ------------ | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| React        | “React 19 TypeScript app forms state localStorage custom hooks” → `/reactjs/react.dev` | “Using useState and useEffect with localStorage, controlled forms, dialog accessibility, useId” |
| Vite         | “Vite React TypeScript project setup build preview configuration” → `/vitejs/vite`     | “Scaffold a React TypeScript app, tsconfig, scripts, production build and preview”              |
| lucide-react | “lucide-react icon components React usage” → `/websites/lucide_dev_guide`              | “Install and use lucide-react icons in a React app”                                             |

**Skills loaded:**

| Session       | Skills                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build         | `frontend-design`                                                                                                                                                                  |
| UI review     | `frontend-design`, `interface-review`, `better-interface`, `better-accessibility`, `better-typography`, `better-colors`, `better-layout`, `better-motion`, `web-design-guidelines` |
| Documentation | `documentation`                                                                                                                                                                    |

#### Browser verification trail

The agent verified the running app, not just the source:

- Dev server: `http://127.0.0.1:5173/`.
- Production preview: `http://127.0.0.1:4173/`.
- Viewports exercised: `1440×1000`, `1280×900`, `390×844`, `390×800`, `360×800`, and
  `320×700`.
- It cleared `localStorage` and reloaded to retest the demo seed, exercised the add-entry
  and goal dialogs, checked history filters and totals, and inspected console output at
  `error` and `info` levels.

#### Main tools

| Tool                                       | Version used                                               | What it did                                                                                                   | Where it shows up                                                                                                      |
| ------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Node.js                                    | `v24.18.0` installed; README requires `20.19+` or `22.12+` | Ran Vite, TypeScript, Vitest, Oxlint, and npm scripts                                                         | `node -v`; `package.json` scripts                                                                                      |
| npm                                        | `11.16.0`; lockfile format `3`                             | Installed packages and ran all scripts                                                                        | `package-lock.json`, `package.json`                                                                                    |
| Git                                        | Repository on `main`, 4 commits                            | Version control and change history                                                                            | `.git/`, `git log`                                                                                                     |
| Vite                                       | declared `^8.4.0`, installed `8.4.1`                       | Dev server, module graph, production bundling                                                                 | `vite.config.ts`, `vite` scripts                                                                                       |
| `@vitejs/plugin-react`                     | declared `^6.3.0`, installed `6.3.1`                       | React JSX transform and fast refresh                                                                          | `vite.config.ts`                                                                                                       |
| React                                      | declared `^19.3.1`, installed `19.3.1`                     | Component runtime                                                                                             | `src/main.tsx`, all components                                                                                         |
| React DOM                                  | declared `^19.3.1`, installed `19.3.1`                     | Browser rendering and `createRoot`                                                                            | `src/main.tsx`                                                                                                         |
| TypeScript                                 | declared `~7.0.2`, installed `7.0.2`                       | Strict type checking and project builds                                                                       | `tsconfig*.json`, `tsc -b`                                                                                             |
| Vitest                                     | declared `^5.1.2`, installed `5.1.2`                       | Unit test runner                                                                                              | five `*.test.ts` files                                                                                                 |
| Oxlint                                     | pinned exactly `1.94.0`                                    | Linting                                                                                                       | `.oxlintrc.json`, `npm run lint`                                                                                       |
| `lucide-react`                             | declared `^1.88.0`, installed `1.88.0`                     | Every UI icon                                                                                                 | `src/data/categories.ts`, components                                                                                   |
| `@fontsource-variable/bricolage-grotesque` | declared `^5.3.0`, installed `5.3.0`                       | Self-hosted display font                                                                                      | `src/main.tsx`, `--font-display`                                                                                       |
| `@fontsource-variable/instrument-sans`     | declared `^5.3.0`, installed `5.3.0`                       | Self-hosted body font                                                                                         | `src/main.tsx`, `--font-body`                                                                                          |
| `@types/react`                             | declared `^19.3.0`, installed `19.3.3`                     | React type definitions                                                                                        | `tsconfig.app.json`                                                                                                    |
| `@types/react-dom`                         | declared `^19.3.0`, installed `19.3.0`                     | React DOM type definitions                                                                                    | `tsconfig.app.json`                                                                                                    |
| `@types/node`                              | declared `^26.6.6`, installed `26.6.11`                    | Node type definitions                                                                                         | `tsconfig.node.json`                                                                                                   |
| Playwright MCP browser automation          | `0.0.76`; binary at `~/.nix-profile/bin/playwright-mcp`    | Ran the app in a browser, produced accessibility/page snapshots and console logs, and supported visual checks | 60 MCP calls; `.playwright-mcp/` artifacts; dev server `http://127.0.0.1:5173`, preview server `http://127.0.0.1:4173` |
| Screenshot capture                         | Playwright MCP `0.0.76`                                    | Produced the README screenshots                                                                               | `docs/desktop-overview.png` (1425×1559), `docs/mobile-overview.png` (375×3200), `docs/mobile-add-entry.png` (390×844)  |



#### Declared dependencies

Exact dependency declarations from `package.json`:

**Runtime dependencies**

- `react` `^19.3.1`
- `react-dom` `^19.3.1`
- `lucide-react` `^1.88.0` (all icons)
- `@fontsource-variable/bricolage-grotesque` `^5.3.0` (display font)
- `@fontsource-variable/instrument-sans` `^5.3.0` (body font)

**Development dependencies**

- `vite` `^8.4.0`
- `@vitejs/plugin-react` `^6.3.0`
- `typescript` `~7.0.2`
- `vitest` `^5.1.2`
- `oxlint` pinned exactly to `1.94.0`
- `@types/node` `^26.6.6`, `@types/react` `^19.3.0`, `@types/react-dom` `^19.3.0`

Oxlint is pinned because `1.96.0` crashes with SIGILL on the development host (recorded in
`AGENTS.md`). Do not change the pin without testing.

**Configuration files**

- `vite.config.ts`: only `@vitejs/plugin-react` is registered.
- `tsconfig.json`: project references only.
- `tsconfig.app.json`: app source, `ES2023`, `DOM`, bundler resolution, `react-jsx`,
  `noEmit`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`,
  `noFallthroughCasesInSwitch`.
- `tsconfig.node.json`: Node-only config for `vite.config.ts`.
- `.oxlintrc.json`: plugins `react`, `typescript`, `oxc`; rules `react/rules-of-hooks`
  (error) and `react/only-export-components` (warn, constant exports allowed).
- `.gitignore`: ignores `node_modules`, `dist`, coverage, local files, editor folders, and
  `.playwright-mcp`.

**Scripts**

| Command           | Execution              |
| ----------------- | ---------------------- |
| `npm run dev`     | `vite`                 |
| `npm run build`   | `tsc -b && vite build` |
| `npm test`        | `vitest run`           |
| `npm run lint`    | `oxlint`               |
| `npm run preview` | `vite preview`         |

The README requires Node.js `20.19+` or `22.12+`; the machine used Node.js `24.18.0`.

### Construction order

The application was assembled bottom-up so every layer could be tested before UI wiring:

1. **Schema** — `src/types.ts` defined the version-1 data model and unions.
2. **Pure helpers** — `src/lib/date.ts`, `src/lib/money.ts`, `src/data/categories.ts`.
3. **Domain logic** — `src/lib/finance.ts`, `src/lib/insights.ts`,
   `src/lib/validation.ts`.
4. **Sample data and persistence** — `src/lib/demo.ts`, `src/lib/storage.ts`.
5. **Shared UI primitives** — `Modal`, `ProgressBar`, `ProgressRing`, `Toast`,
   `ConfirmDialog`.
6. **Feature components** — `AppShell`, `TransactionRow`, `DonutChart`, `Dashboard`,
   `HistoryView`, `GoalView`, `EntryDialog`, `GoalDialog`.
7. **State owner** — `src/App.tsx` tied state, dialogs, persistence, and actions together.
8. **Presentation system** — `src/styles.css` (3,282 lines of tokens, layout, components,
   responsive rules, motion).
9. **Entry point and shell** — `src/main.tsx`, `index.html`, `public/favicon.svg`.
10. **Tests** — five Vitest files covering all non-UI logic.
11. **Build verification** — `npm run build`, `npm test`, `npm run lint`.


