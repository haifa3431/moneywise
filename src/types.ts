export const INCOME_CATEGORIES = [
  'Pocket money',
  'Gift',
  'Part-time',
  'Other',
] as const

export const EXPENSE_CATEGORIES = [
  'Food & snacks',
  'Travel',
  'Books',
  'Entertainment',
  'Other',
] as const

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number]
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]
export type Category = IncomeCategory | ExpenseCategory
export type EntryType = 'income' | 'expense'

export interface Transaction {
  id: string
  date: string
  type: EntryType
  category: Category
  amount: number
  note: string
  createdAt: string
}

export interface SavingsGoal {
  name: string
  target: number
  targetDate: string
  createdAt: string
}

export interface FinanceState {
  version: 1
  isDemo: boolean
  transactions: Transaction[]
  goal: SavingsGoal | null
}

export interface TransactionInput {
  date: string
  type: EntryType
  category: Category
  amount: number
  note: string
}

export interface TransactionFilters {
  query: string
  type: 'all' | EntryType
  category: 'all' | Category
  from: string
  to: string
}

export type View = 'overview' | 'history' | 'goal'
