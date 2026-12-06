import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Pencil,
  PieChart,
  Plus,
  Sparkles,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { formatFullDate, formatToday } from '../lib/date'
import type { CategorySpending, GoalProgress, Totals } from '../lib/finance'
import type { Insight, InsightTone } from '../lib/insights'
import { formatCurrency, formatPercent } from '../lib/money'
import type { Category, Transaction } from '../types'
import { DonutChart } from './DonutChart'
import { ProgressBar } from './ProgressBar'
import { ProgressRing } from './ProgressRing'
import { TransactionRow } from './TransactionRow'

interface DashboardProps {
  totals: Totals
  spending: CategorySpending[]
  goalProgress: GoalProgress | null
  insights: Insight[]
  transactions: Transaction[]
  today: string
  onAddEntry: () => void
  onEditEntry: (transaction: Transaction) => void
  onDeleteEntry: (transaction: Transaction) => void
  onEditGoal: () => void
  onViewGoal: () => void
  onViewHistory: () => void
  onInspectCategory: (category: Category) => void
}

const INSIGHT_ICONS: Record<InsightTone, LucideIcon> = {
  goal: Target,
  category: PieChart,
  date: CalendarDays,
  positive: Sparkles,
  prompt: Target,
}

function goalStatus(progress: GoalProgress): string {
  if (progress.isComplete) return 'Goal reached'
  if (progress.isOverdue) {
    const days = Math.abs(progress.daysLeft)
    return `${days} ${days === 1 ? 'day' : 'days'} overdue`
  }
  if (progress.daysLeft === 0) return 'Due today'
  return `${progress.daysLeft} ${progress.daysLeft === 1 ? 'day' : 'days'} left`
}

export function Dashboard({
  totals,
  spending,
  goalProgress,
  insights,
  transactions,
  today,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onEditGoal,
  onViewGoal,
  onViewHistory,
  onInspectCategory,
}: DashboardProps) {
  const balanceNote =
    totals.balance < 0
      ? 'You have spent more than you received so far.'
      : totals.income > 0
        ? `${formatPercent(totals.savingsRate)} of everything you received is still yours.`
        : 'Add money in to start building your balance.'

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <header className="page-heading">
        <div>
          <p className="date-line">{formatToday(today)}</p>
          <h1>Your money, at a glance</h1>
          <p className="page-subtitle">
            A clear view of what came in, what went out, and what is next.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="button button--ghost" onClick={onEditGoal}>
            {goalProgress ? 'Adjust goal' : 'Set a goal'}
          </button>
          <button type="button" className="button button--primary" onClick={onAddEntry}>
            <Plus size={17} aria-hidden="true" />
            Add entry
          </button>
        </div>
      </header>

      <section className="balance-ticket" aria-labelledby="balance-heading">
        <div className="balance-ticket__main">
          <div className="balance-ticket__label-row">
            <span id="balance-heading">Available balance</span>
            <span className="balance-ticket__pill">
              <span aria-hidden="true" />
              Updated live
            </span>
          </div>
          <p className="balance-ticket__amount">{formatCurrency(totals.balance)}</p>
          <p className="balance-ticket__note">{balanceNote}</p>
          <div className="balance-ticket__actions">
            <button type="button" className="button button--lime" onClick={onAddEntry}>
              <Plus size={17} aria-hidden="true" />
              Add entry
            </button>
            <button
              type="button"
              className="button button--on-dark-ghost"
              onClick={onViewHistory}
            >
              View history
            </button>
          </div>
        </div>

        <div className="balance-ticket__divider" aria-hidden="true" />

        <div className="balance-ticket__goal">
          {goalProgress ? (
            <>
              <ProgressRing
                progress={goalProgress.progress}
                label={`Progress toward ${goalProgress.goal.name}`}
                size="small"
              />
              <div className="ticket-goal__copy">
                <span>Savings goal</span>
                <strong>{goalProgress.goal.name}</strong>
                <p>
                  {formatCurrency(goalProgress.saved)} of{' '}
                  {formatCurrency(goalProgress.goal.target)}
                </p>
              </div>
              <button type="button" className="ticket-link" onClick={onViewGoal}>
                See the plan
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="ticket-goal__empty">
              <span className="ticket-goal__target" aria-hidden="true">
                <Target size={22} />
              </span>
              <div>
                <strong>No goal set yet</strong>
                <p>Give your savings a target and a date.</p>
              </div>
              <button type="button" className="ticket-link" onClick={onEditGoal}>
                Set a goal
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="stat-strip" aria-label="Money summary">
        <div className="stat">
          <span className="stat__icon stat__icon--in" aria-hidden="true">
            <ArrowDownLeft size={19} />
          </span>
          <div>
            <span className="stat__label">Money received</span>
            <strong>{formatCurrency(totals.income)}</strong>
            <small>All recorded money in</small>
          </div>
        </div>
        <div className="stat">
          <span className="stat__icon stat__icon--out" aria-hidden="true">
            <ArrowUpRight size={19} />
          </span>
          <div>
            <span className="stat__label">Money spent</span>
            <strong>{formatCurrency(totals.expense)}</strong>
            <small>All recorded money out</small>
          </div>
        </div>
        <div className="stat">
          <span className="stat__icon stat__icon--week" aria-hidden="true">
            <CalendarDays size={19} />
          </span>
          <div>
            <span className="stat__label">Spent this week</span>
            <strong>{formatCurrency(totals.weekExpense)}</strong>
            <small>Last 7 days, including today</small>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="panel panel--chart" aria-labelledby="chart-heading">
          <div className="panel__heading">
            <div>
              <h2 id="chart-heading">Where your money goes</h2>
              <p>All recorded expenses, grouped by category.</p>
            </div>
            <span className="panel__icon" aria-hidden="true">
              <PieChart size={19} />
            </span>
          </div>
          <DonutChart data={spending} onInspectCategory={onInspectCategory} />
        </section>

        <section className="panel panel--insights" aria-labelledby="insights-heading">
          <div className="panel__heading">
            <div>
              <h2 id="insights-heading">Smart alerts</h2>
              <p>Useful nudges, recalculated from your entries.</p>
            </div>
            <span className="live-badge">
              <span aria-hidden="true" />
              Live
            </span>
          </div>

          <ul className="insight-list">
            {insights.map((insight) => {
              const Icon = INSIGHT_ICONS[insight.tone]
              return (
                <li key={insight.id} className={`insight insight--${insight.tone}`}>
                  <span className="insight__icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <strong>{insight.title}</strong>
                    <p>{insight.message}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel panel--goal" aria-labelledby="goal-heading">
          {goalProgress ? (
            <>
              <div className="panel__heading">
                <div>
                  <h2 id="goal-heading">Savings goal</h2>
                  <p>
                    {goalProgress.goal.name} by{' '}
                    {formatFullDate(goalProgress.goal.targetDate)}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={onEditGoal}
                  aria-label="Edit savings goal"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="goal-mini__summary">
                <div>
                  <span>Saved so far</span>
                  <strong>{formatCurrency(goalProgress.saved)}</strong>
                  <small>of {formatCurrency(goalProgress.goal.target)}</small>
                </div>
                <span className="goal-mini__percent">
                  {formatPercent(goalProgress.progress)}
                </span>
              </div>

              <ProgressBar
                value={goalProgress.progress}
                label={`Progress toward ${goalProgress.goal.name}`}
                tone={goalProgress.isComplete ? 'lime' : 'green'}
              />

              <div className="goal-mini__stats">
                <div>
                  <span>Still to save</span>
                  <strong>{formatCurrency(goalProgress.remaining)}</strong>
                </div>
                <div>
                  <span>Timeline</span>
                  <strong>{goalStatus(goalProgress)}</strong>
                </div>
                <div>
                  <span>Daily target</span>
                  <strong>
                    {goalProgress.dailyNeeded > 0
                      ? formatCurrency(goalProgress.dailyNeeded)
                      : 'Done'}
                  </strong>
                </div>
              </div>

              <button type="button" className="text-link" onClick={onViewGoal}>
                View full goal
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="empty-state empty-state--goal">
              <span className="empty-state__icon" aria-hidden="true">
                <Target size={23} />
              </span>
              <h2 id="goal-heading">Give your savings a finish line.</h2>
              <p>
                Set a target amount and date. We will turn it into a daily saving
                plan.
              </p>
              <button type="button" className="button button--primary" onClick={onEditGoal}>
                Set a goal
              </button>
            </div>
          )}
        </section>

        <section className="panel panel--recent" aria-labelledby="recent-heading">
          <div className="panel__heading">
            <div>
              <h2 id="recent-heading">Recent activity</h2>
              <p>Your latest entries, newest first.</p>
            </div>
            {transactions.length > 0 ? (
              <button type="button" className="text-link" onClick={onViewHistory}>
                View all
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {transactions.length > 0 ? (
            <div className="recent-list">
              {transactions.slice(0, 5).map((transaction) => (
                <TransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  today={today}
                  onEdit={onEditEntry}
                  onDelete={onDeleteEntry}
                  compact
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state__icon" aria-hidden="true">
                <Plus size={22} />
              </span>
              <h3>No entries yet</h3>
              <p>Add pocket money or your first expense to bring this page to life.</p>
              <button type="button" className="button button--primary" onClick={onAddEntry}>
                Add your first entry
              </button>
            </div>
          )}
        </section>
      </div>

      <p className="page-footnote">
        Totals use every entry you have saved on this device. Dates are shown as
        calendar days, not 24-hour periods.
      </p>
    </main>
  )
}
