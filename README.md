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

| Desktop dashboard | Phone dashboard | Add entry on phone |
| --- | --- | --- |
| ![Desktop](docs/desktop-overview.png) | ![Mobile](docs/mobile-overview.png) | ![Mobile add entry](docs/mobile-add-entry.png) |

## Run Locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173/`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check with TypeScript and build for production. |
| `npm test` | Run the Vitest unit suite. |
| `npm run lint` | Run Oxlint. |
| `npm run preview` | Serve the production build locally. |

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
