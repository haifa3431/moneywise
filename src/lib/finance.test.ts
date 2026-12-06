import { describe, expect, it } from 'vitest'
import type { FinanceState, SavingsGoal, Transaction } from '../types'
import { createDemoState } from './demo'
import {
  calculateGoalProgress,
  calculateTotals,
  filterTransactions,
  getCategorySpending,
  getNoSpendDays,
  getSavingsPace,
  getWeekComparison,
  sortTransactions,
} from './finance'

const TODAY = '2026-12-06'

function transaction(
  overrides: Partial<Transaction> & Pick<Transaction, 'date' | 'type' | 'category' | 'amount'>,
): Transaction {
  return {
    id: overrides.id ?? `entry-${overrides.date}-${overrides.amount}`,
    note: '',
    createdAt: `${overrides.date}T12:00:00.000Z`,
    ...overrides,
  }
}

function goal(overrides: Partial<SavingsGoal> = {}): SavingsGoal {
  return {
    name: 'Headphones',
    target: 1000,
    targetDate: '2026-12-16',
    createdAt: '2026-11-26',
    ...overrides,
  }
}

describe('demo data', () => {
  it('produces the totals shown in the product brief', () => {
    const state = createDemoState(TODAY)
    const totals = calculateTotals(state.transactions, TODAY)
    const spending = getCategorySpending(state.transactions)

    expect(state.isDemo).toBe(true)
    expect(totals).toMatchObject({
      income: 9700,
      expense: 2339,
      balance: 7361,
      weekExpense: 759,
    })
    expect(spending[0]).toMatchObject({
      category: 'Food & snacks',
      amount: 880,
    })
    expect(spending[0].share).toBeCloseTo(880 / 2339)
  })

  it('calculates the daily plan from the sample goal', () => {
    const state = createDemoState(TODAY)
    const totals = calculateTotals(state.transactions, TODAY)
    const progress = calculateGoalProgress(state.goal, totals.balance, TODAY)

    expect(progress).not.toBeNull()
    expect(progress?.remaining).toBe(1639)
    expect(progress?.daysLeft).toBe(30)
    expect(progress?.dailyNeeded).toBe(55)
  })
})

describe('totals and categories', () => {
  it('includes today and the previous six days in the weekly figures', () => {
    const transactions = [
      transaction({ date: TODAY, type: 'expense', category: 'Food & snacks', amount: 40 }),
      transaction({ date: '2026-11-30', type: 'expense', category: 'Travel', amount: 60 }),
      transaction({ date: '2026-11-29', type: 'expense', category: 'Travel', amount: 100 }),
    ]

    expect(calculateTotals(transactions, TODAY).weekExpense).toBe(100)
    expect(getWeekComparison(transactions, TODAY)).toEqual({
      current: 100,
      previous: 100,
      change: 0,
    })
  })

  it('sorts newest entries first and keeps same-day creation order stable', () => {
    const older = transaction({
      id: 'older',
      date: '2026-12-04',
      type: 'income',
      category: 'Gift',
      amount: 10,
    })
    const newer = transaction({
      id: 'newer',
      date: '2026-12-05',
      type: 'income',
      category: 'Gift',
      amount: 10,
    })

    expect(sortTransactions([older, newer]).map((item) => item.id)).toEqual([
      'newer',
      'older',
    ])
  })

  it('counts days since the latest expense', () => {
    const transactions = [
      transaction({ date: '2026-12-03', type: 'expense', category: 'Books', amount: 10 }),
      transaction({ date: '2026-12-05', type: 'income', category: 'Gift', amount: 10 }),
    ]

    expect(getNoSpendDays(transactions, TODAY)).toBe(3)
    expect(getNoSpendDays([], TODAY)).toBeNull()
  })
})

describe('goal progress', () => {
  it('caps progress at the target and marks a goal complete', () => {
    const progress = calculateGoalProgress(goal(), 1200, TODAY)

    expect(progress?.progress).toBe(1)
    expect(progress?.remaining).toBe(0)
    expect(progress?.isComplete).toBe(true)
    expect(progress?.dailyNeeded).toBe(0)
  })

  it('treats a negative balance as zero saved', () => {
    const progress = calculateGoalProgress(goal(), -50, TODAY)

    expect(progress?.saved).toBe(0)
    expect(progress?.remaining).toBe(1000)
  })

  it('flags an overdue goal and asks for the full remainder', () => {
    const progress = calculateGoalProgress(
      goal({ targetDate: '2026-12-05' }),
      500,
      TODAY,
    )

    expect(progress?.isOverdue).toBe(true)
    expect(progress?.daysLeft).toBe(-1)
    expect(progress?.dailyNeeded).toBe(500)
  })

  it('compares current savings with an even pace', () => {
    const pacedGoal = goal({ target: 300, targetDate: '2026-12-26' })
    const progress = calculateGoalProgress(pacedGoal, 150, TODAY)
    const pace = getSavingsPace(pacedGoal, progress, TODAY)

    expect(pace?.expected).toBe(100)
    expect(pace?.difference).toBe(50)
  })
})

describe('history filters', () => {
  const state = createDemoState(TODAY)
  const emptyFilters = {
    query: '',
    type: 'all' as const,
    category: 'all' as const,
    from: '',
    to: '',
  }

  it('filters by type, category, and note text', () => {
    expect(
      filterTransactions(state.transactions, { ...emptyFilters, type: 'income' }),
    ).toHaveLength(4)
    expect(
      filterTransactions(state.transactions, {
        ...emptyFilters,
        category: 'Food & snacks',
      }),
    ).toHaveLength(4)
    expect(
      filterTransactions(state.transactions, { ...emptyFilters, query: 'metro' }),
    ).toHaveLength(1)
  })

  it('filters dates inclusively', () => {
    const filtered = filterTransactions(state.transactions, {
      ...emptyFilters,
      from: '2026-12-01',
      to: '2026-12-03',
    })

    expect(filtered.map((item) => item.date)).toEqual([
      '2026-12-03',
      '2026-12-02',
      '2026-12-01',
    ])
  })
})

describe('empty state', () => {
  it('does not invent a goal or sample entries', () => {
    const state: FinanceState = {
      version: 1,
      isDemo: false,
      transactions: [],
      goal: null,
    }

    expect(calculateTotals(state.transactions, TODAY).balance).toBe(0)
    expect(getCategorySpending(state.transactions)).toEqual([])
    expect(calculateGoalProgress(state.goal, 0, TODAY)).toBeNull()
  })
})
