import {
  ArrowRight,
  CalendarDays,
  Check,
  Flag,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { formatFullDate, formatToday } from '../lib/date'
import type { GoalProgress, SavingsPace } from '../lib/finance'
import { formatCurrency, formatPercent } from '../lib/money'
import { ProgressBar } from './ProgressBar'
import { ProgressRing } from './ProgressRing'

interface GoalViewProps {
  goalProgress: GoalProgress | null
  pace: SavingsPace | null
  today: string
  onEditGoal: () => void
  onAddEntry: () => void
  onViewHistory: () => void
}

const MILESTONES = [25, 50, 75, 100]

function timelineLabel(progress: GoalProgress): string {
  if (progress.isComplete) return 'Goal reached'
  if (progress.isOverdue) {
    const days = Math.abs(progress.daysLeft)
    return `${days} ${days === 1 ? 'day' : 'days'} overdue`
  }
  if (progress.daysLeft === 0) return 'Due today'
  return `${progress.daysLeft} ${progress.daysLeft === 1 ? 'day' : 'days'} left`
}

export function GoalView({
  goalProgress,
  pace,
  today,
  onEditGoal,
  onAddEntry,
  onViewHistory,
}: GoalViewProps) {
  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <header className="page-heading">
        <div>
          <p className="date-line">{formatToday(today)}</p>
          <h1>Turn a target into a plan</h1>
          <p className="page-subtitle">
            One number, one date, and a daily amount that makes both feel reachable.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="button button--ghost" onClick={onViewHistory}>
            View history
          </button>
          <button type="button" className="button button--primary" onClick={onAddEntry}>
            <Plus size={17} aria-hidden="true" />
            Add entry
          </button>
        </div>
      </header>

      {goalProgress ? (
        <>
          <section className="goal-hero" aria-labelledby="goal-title">
            <div className="goal-hero__copy">
              <div className="goal-hero__topline">
                <span className="goal-hero__kicker">Saving for</span>
                <span
                  className={`status-badge${
                    goalProgress.isComplete
                      ? ' status-badge--success'
                      : goalProgress.isOverdue
                        ? ' status-badge--warning'
                        : ''
                  }`}
                >
                  {goalProgress.isComplete ? (
                    <Sparkles size={14} aria-hidden="true" />
                  ) : (
                    <CalendarDays size={14} aria-hidden="true" />
                  )}
                  {timelineLabel(goalProgress)}
                </span>
              </div>

              <h2 id="goal-title">{goalProgress.goal.name}</h2>
              <p className="goal-hero__meta">
                <strong>{formatCurrency(goalProgress.goal.target)}</strong> target
                <span aria-hidden="true">/</span>
                by {formatFullDate(goalProgress.goal.targetDate)}
              </p>

              <div className="goal-hero__progress">
                <div className="goal-hero__progress-labels">
                  <span>{formatCurrency(goalProgress.saved)} saved</span>
                  <span>{formatCurrency(goalProgress.remaining)} to go</span>
                </div>
                <ProgressBar
                  value={goalProgress.progress}
                  label={`Progress toward ${goalProgress.goal.name}`}
                  tone={goalProgress.isComplete ? 'lime' : 'green'}
                />
              </div>

              <div className="goal-hero__actions">
                <button type="button" className="button button--primary" onClick={onEditGoal}>
                  Edit goal
                </button>
                <button type="button" className="button button--ghost" onClick={onAddEntry}>
                  Add money or expense
                </button>
              </div>
            </div>

            <div className="goal-hero__visual">
              <ProgressRing
                progress={goalProgress.progress}
                label={`Progress toward ${goalProgress.goal.name}`}
                size="large"
                tone="green"
              />
              <p>
                {goalProgress.isComplete
                  ? 'Every rupee of this goal is covered.'
                  : `${formatPercent(goalProgress.progress)} of the target is covered.`}
              </p>
            </div>
          </section>

          <section className="goal-metrics" aria-label="Goal details">
            <div className="goal-metric">
              <span className="goal-metric__icon goal-metric__icon--saved" aria-hidden="true">
                <Target size={19} />
              </span>
              <span>Saved so far</span>
              <strong>{formatCurrency(goalProgress.saved)}</strong>
              <small>Your current balance</small>
            </div>
            <div className="goal-metric">
              <span className="goal-metric__icon goal-metric__icon--left" aria-hidden="true">
                <Flag size={19} />
              </span>
              <span>Still to save</span>
              <strong>{formatCurrency(goalProgress.remaining)}</strong>
              <small>{goalProgress.isComplete ? 'Target covered' : 'To reach the goal'}</small>
            </div>
            <div className="goal-metric">
              <span className="goal-metric__icon goal-metric__icon--days" aria-hidden="true">
                <CalendarDays size={19} />
              </span>
              <span>Time left</span>
              <strong>{timelineLabel(goalProgress)}</strong>
              <small>{formatFullDate(goalProgress.goal.targetDate)}</small>
            </div>
            <div className="goal-metric">
              <span className="goal-metric__icon goal-metric__icon--daily" aria-hidden="true">
                <TrendingUp size={19} />
              </span>
              <span>Daily amount</span>
              <strong>
                {goalProgress.dailyNeeded > 0
                  ? formatCurrency(goalProgress.dailyNeeded)
                  : 'Done'}
              </strong>
              <small>{goalProgress.isComplete ? 'Nothing left to add' : 'To stay on plan'}</small>
            </div>
          </section>

          <div className="goal-detail-grid">
            <section className="panel" aria-labelledby="pace-heading">
              <div className="panel__heading">
                <div>
                  <h2 id="pace-heading">Goal pace</h2>
                  <p>A steady-saving checkpoint based on your goal start date.</p>
                </div>
                <span className="panel__icon" aria-hidden="true">
                  <TrendingUp size={19} />
                </span>
              </div>

              {goalProgress.isComplete ? (
                <div className="pace-message pace-message--good">
                  <Sparkles size={20} aria-hidden="true" />
                  <div>
                    <strong>Target covered.</strong>
                    <p>Your balance is at or above the goal amount.</p>
                  </div>
                </div>
              ) : pace ? (
                <div
                  className={`pace-message ${pace.difference >= 0 ? 'pace-message--good' : 'pace-message--warn'}`}
                >
                  {pace.difference >= 0 ? (
                    <Sparkles size={20} aria-hidden="true" />
                  ) : (
                    <Flag size={20} aria-hidden="true" />
                  )}
                  <div>
                    <strong>
                      {pace.difference >= 0 ? 'Ahead of pace' : 'A little behind pace'}
                    </strong>
                    <p>
                      You are {formatCurrency(Math.abs(pace.difference))}{' '}
                      {pace.difference >= 0 ? 'ahead of' : 'behind'} the steady
                      checkpoint of {formatCurrency(pace.expected)}.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pace-message">
                  <Flag size={20} aria-hidden="true" />
                  <div>
                    <strong>Add a few entries to see your pace.</strong>
                    <p>
                      Your pace appears once the goal has a start date and a future
                      deadline.
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section className="panel" aria-labelledby="milestones-heading">
              <div className="panel__heading">
                <div>
                  <h2 id="milestones-heading">Savings milestones</h2>
                  <p>Small wins on the way to the full amount.</p>
                </div>
              </div>

              <ol className="milestone-list">
                {MILESTONES.map((milestone) => {
                  const reached = Math.round(goalProgress.progress * 100) >= milestone
                  return (
                    <li
                      key={milestone}
                      className={`milestone${reached ? ' milestone--reached' : ''}`}
                    >
                      <span className="milestone__marker" aria-hidden="true">
                        {reached ? <Check size={15} strokeWidth={3} /> : milestone}
                      </span>
                      <div>
                        <strong>{milestone}% saved</strong>
                        <span>
                          {reached
                            ? 'Milestone reached'
                            : `${formatCurrency(goalProgress.goal.target * (milestone / 100))} target`}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          </div>

          <div className="goal-explainer">
            <span className="goal-explainer__icon" aria-hidden="true">
              <Target size={20} />
            </span>
            <div>
              <strong>How progress works</strong>
              <p>
                MoneyWise treats your current balance as savings toward this goal:
                money in minus money out. Add an expense and progress updates
                immediately.
              </p>
            </div>
            <button type="button" className="text-link" onClick={onViewHistory}>
              Review entries
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <section className="goal-empty-state" aria-labelledby="goal-empty-heading">
          <span className="goal-empty-state__art" aria-hidden="true">
            <Target size={34} />
          </span>
          <h2 id="goal-empty-heading">You have not set a goal yet.</h2>
          <p>
            Pick something you want to buy or save for. Add a target amount and a
            date, and MoneyWise will calculate what to save each day.
          </p>
          <button type="button" className="button button--primary" onClick={onEditGoal}>
            Set your first goal
          </button>
          <button type="button" className="text-link" onClick={onAddEntry}>
            Add an entry first
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </section>
      )}
    </main>
  )
}
