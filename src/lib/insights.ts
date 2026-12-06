import { CATEGORY_META } from '../data/categories'
import type { GoalProgress, SavingsPace, Totals, WeekComparison } from './finance'
import { formatCurrency, formatPercent } from './money'

export type InsightTone = 'goal' | 'category' | 'date' | 'positive' | 'prompt'

export interface Insight {
  id: string
  tone: InsightTone
  title: string
  message: string
}

interface InsightInput {
  totals: Totals
  topCategory: { category: string; share: number } | null
  goalProgress: GoalProgress | null
  week: WeekComparison
  noSpendDays: number | null
  pace: SavingsPace | null
}

function pluralizeDays(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

export function buildInsights({
  totals,
  topCategory,
  goalProgress,
  week,
  noSpendDays,
  pace,
}: InsightInput): Insight[] {
  const insights: Insight[] = []

  if (goalProgress) {
    const { goal, remaining, daysLeft, isComplete, isOverdue } = goalProgress

    if (isComplete) {
      insights.push({
        id: 'goal-complete',
        tone: 'positive',
        title: 'Goal reached',
        message: `You've saved ${formatCurrency(goal.target)} for ${goal.name}. Anything extra is a head start on the next goal.`,
      })
    } else if (isOverdue) {
      insights.push({
        id: 'goal-overdue',
        tone: 'goal',
        title: 'Goal date has passed',
        message: `Your ${formatCurrency(goal.target)} goal was due ${pluralizeDays(Math.abs(daysLeft))} ago. Move the date or add ${formatCurrency(remaining)} to get back on track.`,
      })
    } else if (daysLeft === 0) {
      insights.push({
        id: 'goal-today',
        tone: 'goal',
        title: 'Last day for this goal',
        message: `You need ${formatCurrency(remaining)} more today to reach ${goal.name}.`,
      })
    } else {
      const dailyNeeded = Math.ceil(remaining / daysLeft)
      insights.push({
        id: 'goal-daily',
        tone: 'goal',
        title: 'Daily savings plan',
        message: `Save ${formatCurrency(dailyNeeded)} a day to reach your goal in ${pluralizeDays(daysLeft)}.`,
      })
    }
  } else {
    insights.push({
      id: 'goal-missing',
      tone: 'prompt',
      title: 'Make a plan',
      message: 'Set a savings goal to unlock a daily target and a progress bar.',
    })
  }

  if (topCategory) {
    const meta = CATEGORY_META[topCategory.category as keyof typeof CATEGORY_META]
    const share = Math.max(1, Math.round(topCategory.share * 100))
    const verb = meta?.plural ? 'are' : 'is'
    insights.push({
      id: 'top-category',
      tone: 'category',
      title: 'Biggest spending category',
      message: `${meta?.label ?? topCategory.category} ${verb} ${formatPercent(share / 100)} of your spending.`,
    })
  }

  if (totals.expense > 0) {
    const change = week.change
    let message = `You've spent ${formatCurrency(week.current)} in the last 7 days.`

    if (change !== null && Math.abs(change) >= 0.005) {
      const amount = formatPercent(Math.abs(change))
      message += ` That's ${amount} ${change > 0 ? 'more' : 'less'} than the week before.`
    } else if (week.previous > 0) {
      message += ' That is about the same as the week before.'
    }

    insights.push({
      id: 'week-spend',
      tone: 'date',
      title: 'Last 7 days',
      message,
    })
  }

  if (noSpendDays !== null) {
    if (noSpendDays === 0) {
      insights.push({
        id: 'spend-today',
        tone: 'date',
        title: 'Spending logged today',
        message: 'A small, deliberate spend still counts. Your next no-spend day can start now.',
      })
    } else {
      insights.push({
        id: 'no-spend',
        tone: 'positive',
        title: 'No-spend streak',
        message: `It has been ${pluralizeDays(noSpendDays)} since your last expense. Keep the pause going.`,
      })
    }
  }

  if (pace && Math.abs(pace.difference) >= 100) {
    insights.push({
      id: 'goal-pace',
      tone: pace.difference >= 0 ? 'positive' : 'goal',
      title: 'Goal pace',
      message:
        pace.difference >= 0
          ? `You're ${formatCurrency(pace.difference)} ahead of a steady saving pace.`
          : `You're ${formatCurrency(Math.abs(pace.difference))} behind a steady saving pace. A small top-up this week can close the gap.`,
    })
  }

  return insights.slice(0, 4)
}
