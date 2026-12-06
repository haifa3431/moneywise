import type { FinanceState, SavingsGoal, Transaction } from '../types'
import { isCategoryForType } from '../data/categories'
import { createDemoState } from './demo'
import { createEmptyState } from './finance'
import { isValidISODate } from './date'

export const STORAGE_KEY = 'moneywise.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function sanitizeTransaction(value: unknown): Transaction | null {
  if (!isRecord(value)) return null

  const { id, date, type, category, amount, note, createdAt } = value
  if (
    typeof id !== 'string' ||
    typeof date !== 'string' ||
    !isValidISODate(date) ||
    (type !== 'income' && type !== 'expense') ||
    typeof category !== 'string' ||
    !isCategoryForType(category as Transaction['category'], type) ||
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    typeof note !== 'string'
  ) {
    return null
  }

  return {
    id,
    date,
    type,
    category: category as Transaction['category'],
    amount,
    note: note.slice(0, 120),
    createdAt:
      typeof createdAt === 'string' && !Number.isNaN(Date.parse(createdAt))
        ? createdAt
        : `${date}T00:00:00.000Z`,
  }
}

function sanitizeGoal(value: unknown): SavingsGoal | null {
  if (!isRecord(value)) return null

  const { name, target, targetDate, createdAt } = value
  if (
    typeof target !== 'number' ||
    !Number.isFinite(target) ||
    target <= 0 ||
    typeof targetDate !== 'string' ||
    !isValidISODate(targetDate)
  ) {
    return null
  }

  return {
    name:
      typeof name === 'string' && name.trim()
        ? name.trim().slice(0, 60)
        : 'My savings goal',
    target,
    targetDate,
    createdAt:
      typeof createdAt === 'string' && !Number.isNaN(Date.parse(createdAt))
        ? createdAt
        : targetDate,
  }
}

function sanitizeState(value: unknown): FinanceState | null {
  if (!isRecord(value) || value.version !== 1) return null
  if (!Array.isArray(value.transactions)) return null

  const transactions = value.transactions
    .map(sanitizeTransaction)
    .filter((transaction): transaction is Transaction => transaction !== null)

  return {
    version: 1,
    isDemo: value.isDemo === true,
    transactions,
    goal: value.goal === null ? null : sanitizeGoal(value.goal),
  }
}

export function loadFinanceState(): FinanceState {
  if (typeof window === 'undefined') return createEmptyState()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDemoState()

    const parsed: unknown = JSON.parse(raw)
    return sanitizeState(parsed) ?? createEmptyState()
  } catch {
    return createEmptyState()
  }
}

export function saveFinanceState(state: FinanceState): boolean {
  if (typeof window === 'undefined') return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
