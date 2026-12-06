import { describe, expect, it } from 'vitest'
import { createDemoState } from './demo'
import {
  calculateGoalProgress,
  calculateTotals,
  getCategorySpending,
  getNoSpendDays,
  getSavingsPace,
  getWeekComparison,
} from './finance'
import { buildInsights } from './insights'

const TODAY = '2026-12-06'

function demoInsights() {
  const state = createDemoState(TODAY)
  const totals = calculateTotals(state.transactions, TODAY)
  const goalProgress = calculateGoalProgress(state.goal, totals.balance, TODAY)
  const pace = getSavingsPace(state.goal, goalProgress, TODAY)

  return buildInsights({
    totals,
    topCategory: getCategorySpending(state.transactions)[0] ?? null,
    goalProgress,
    week: getWeekComparison(state.transactions, TODAY),
    noSpendDays: getNoSpendDays(state.transactions, TODAY),
    pace,
  })
}

describe('smart alerts', () => {
  it('shows the required daily savings message', () => {
    const insights = demoInsights()
    const daily = insights.find((insight) => insight.id === 'goal-daily')

    expect(daily?.message).toBe('Save ₹55 a day to reach your goal in 30 days.')
  })

  it('identifies the biggest spending category', () => {
    const insights = demoInsights()
    const category = insights.find((insight) => insight.id === 'top-category')

    expect(category?.message).toBe('Food & snacks are 38% of your spending.')
  })

  it('limits the dashboard to four alerts', () => {
    expect(demoInsights()).toHaveLength(4)
  })

  it('prompts for a goal when none exists', () => {
    const insights = buildInsights({
      totals: {
        income: 0,
        expense: 0,
        balance: 0,
        weekIncome: 0,
        weekExpense: 0,
        savingsRate: 0,
      },
      topCategory: null,
      goalProgress: null,
      week: { current: 0, previous: 0, change: 0 },
      noSpendDays: null,
      pace: null,
    })

    expect(insights.map((insight) => insight.id)).toContain('goal-missing')
    expect(insights).toHaveLength(1)
  })
})
