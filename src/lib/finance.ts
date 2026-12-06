import type {
  Category,
  FinanceState,
  SavingsGoal,
  Transaction,
  TransactionFilters,
} from '../types'
import { differenceInCalendarDays, isWithinLastDays, todayISO } from './date'

export interface Totals {
  income: number
  expense: number
  balance: number
  weekIncome: number
  weekExpense: number
  savingsRate: number
}

export interface CategorySpending {
  category: Category
  amount: number
  share: number
}

export interface GoalProgress {
  goal: SavingsGoal
  saved: number
  remaining: number
  progress: number
  daysLeft: number
  dailyNeeded: number
  isComplete: boolean
  isOverdue: boolean
}

export interface WeekComparison {
  current: number
  previous: number
  change: number | null
}

export interface SavingsPace {
  expected: number
  difference: number
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export function sortTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    if (byDate !== 0) return byDate
    return b.createdAt.localeCompare(a.createdAt)
  })
}

export function calculateTotals(
  transactions: Transaction[],
  today = todayISO(),
): Totals {
  let income = 0
  let expense = 0
  let weekIncome = 0
  let weekExpense = 0

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      income += transaction.amount
      if (isWithinLastDays(transaction.date, 7, today)) {
        weekIncome += transaction.amount
      }
    } else {
      expense += transaction.amount
      if (isWithinLastDays(transaction.date, 7, today)) {
        weekExpense += transaction.amount
      }
    }
  }

  return {
    income,
    expense,
    balance: income - expense,
    weekIncome,
    weekExpense,
    savingsRate: income > 0 ? (income - expense) / income : 0,
  }
}

export function getCategorySpending(
  transactions: Transaction[],
): CategorySpending[] {
  const expenseByCategory = new Map<Category, number>()
  let total = 0

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue
    expenseByCategory.set(
      transaction.category,
      (expenseByCategory.get(transaction.category) ?? 0) + transaction.amount,
    )
    total += transaction.amount
  }

  if (total === 0) return []

  return [...expenseByCategory.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      share: amount / total,
    }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category))
}

export function calculateGoalProgress(
  goal: SavingsGoal | null,
  balance: number,
  today = todayISO(),
): GoalProgress | null {
  if (!goal || goal.target <= 0) return null

  const saved = Math.max(0, balance)
  const remaining = Math.max(0, goal.target - saved)
  const progress = clamp(saved / goal.target, 0, 1)
  const daysLeft = differenceInCalendarDays(today, goal.targetDate)
  const dailyNeeded =
    remaining > 0 ? (daysLeft > 0 ? Math.ceil(remaining / daysLeft) : remaining) : 0

  return {
    goal,
    saved,
    remaining,
    progress,
    daysLeft,
    dailyNeeded,
    isComplete: remaining === 0,
    isOverdue: daysLeft < 0 && remaining > 0,
  }
}

export function getWeekComparison(
  transactions: Transaction[],
  today = todayISO(),
): WeekComparison {
  let current = 0
  let previous = 0

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue
    const age = differenceInCalendarDays(transaction.date, today)
    if (age >= 0 && age < 7) current += transaction.amount
    if (age >= 7 && age < 14) previous += transaction.amount
  }

  return {
    current,
    previous,
    change:
      previous > 0 ? (current - previous) / previous : current > 0 ? null : 0,
  }
}

export function getNoSpendDays(
  transactions: Transaction[],
  today = todayISO(),
): number | null {
  const latestExpense = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce<string | null>(
      (latest, transaction) =>
        !latest || transaction.date > latest ? transaction.date : latest,
      null,
    )

  if (!latestExpense) return null
  return Math.max(0, differenceInCalendarDays(latestExpense, today))
}

export function getSavingsPace(
  goal: SavingsGoal | null,
  progress: GoalProgress | null,
  today = todayISO(),
): SavingsPace | null {
  if (!goal || !progress || progress.isComplete) return null

  const totalDays = differenceInCalendarDays(goal.createdAt, goal.targetDate)
  if (totalDays <= 0) return null

  const elapsedDays = clamp(
    differenceInCalendarDays(goal.createdAt, today),
    0,
    totalDays,
  )
  const expected = goal.target * (elapsedDays / totalDays)

  return {
    expected,
    difference: progress.saved - expected,
  }
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const query = filters.query.trim().toLocaleLowerCase('en-IN')

  return sortTransactions(
    transactions.filter((transaction) => {
      if (filters.type !== 'all' && transaction.type !== filters.type) return false
      if (
        filters.category !== 'all' &&
        transaction.category !== filters.category
      ) {
        return false
      }
      if (filters.from && transaction.date < filters.from) return false
      if (filters.to && transaction.date > filters.to) return false

      if (query) {
        const haystack = [
          transaction.category,
          transaction.note,
          String(transaction.amount),
          transaction.type === 'income' ? 'money in received' : 'money out spent',
        ]
          .join(' ')
          .toLocaleLowerCase('en-IN')

        if (!haystack.includes(query)) return false
      }

      return true
    }),
  )
}

export function getMonthSpend(
  transactions: Transaction[],
  today = todayISO(),
): number {
  const month = today.slice(0, 7)
  return transactions.reduce(
    (sum, transaction) =>
      transaction.type === 'expense' && transaction.date.startsWith(month)
        ? sum + transaction.amount
        : sum,
    0,
  )
}

export function createEmptyState(): FinanceState {
  return {
    version: 1,
    isDemo: false,
    transactions: [],
    goal: null,
  }
}

export function getTopCategory(
  spending: CategorySpending[],
): CategorySpending | null {
  return spending[0] ?? null
}

export function getBalanceShare(totals: Totals): number {
  return totals.income > 0 ? clamp(totals.balance / totals.income, 0, 1) : 0
}

