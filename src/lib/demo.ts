import type { FinanceState, Transaction } from '../types'
import { addDaysISO, todayISO } from './date'

interface DemoEntry {
  daysAgo: number
  type: Transaction['type']
  category: Transaction['category']
  amount: number
  note: string
}

const DEMO_ENTRIES: DemoEntry[] = [
  {
    daysAgo: 1,
    type: 'expense',
    category: 'Food & snacks',
    amount: 180,
    note: 'Canteen lunch with friends',
  },
  {
    daysAgo: 2,
    type: 'expense',
    category: 'Travel',
    amount: 60,
    note: 'Metro card top-up',
  },
  {
    daysAgo: 3,
    type: 'income',
    category: 'Part-time',
    amount: 800,
    note: 'Tutoring a junior',
  },
  {
    daysAgo: 4,
    type: 'income',
    category: 'Pocket money',
    amount: 2400,
    note: 'Weekly allowance',
  },
  {
    daysAgo: 5,
    type: 'expense',
    category: 'Entertainment',
    amount: 299,
    note: 'Movie night with friends',
  },
  {
    daysAgo: 6,
    type: 'expense',
    category: 'Food & snacks',
    amount: 220,
    note: 'Snacks and chai',
  },
  {
    daysAgo: 8,
    type: 'expense',
    category: 'Books',
    amount: 450,
    note: 'Reference book for class',
  },
  {
    daysAgo: 10,
    type: 'expense',
    category: 'Travel',
    amount: 140,
    note: 'Auto to coaching',
  },
  {
    daysAgo: 12,
    type: 'expense',
    category: 'Other',
    amount: 240,
    note: 'Notebooks and stationery',
  },
  {
    daysAgo: 14,
    type: 'expense',
    category: 'Food & snacks',
    amount: 320,
    note: 'Weekend food',
  },
  {
    daysAgo: 16,
    type: 'income',
    category: 'Gift',
    amount: 500,
    note: 'Birthday gift from family',
  },
  {
    daysAgo: 18,
    type: 'expense',
    category: 'Entertainment',
    amount: 180,
    note: 'Music subscription',
  },
  {
    daysAgo: 21,
    type: 'expense',
    category: 'Food & snacks',
    amount: 160,
    note: 'Lunch at the campus café',
  },
  {
    daysAgo: 23,
    type: 'expense',
    category: 'Travel',
    amount: 90,
    note: 'Bus fare',
  },
  {
    daysAgo: 24,
    type: 'income',
    category: 'Pocket money',
    amount: 6000,
    note: 'Monthly pocket money',
  },
]

export function createDemoState(reference = todayISO()): FinanceState {
  const transactions: Transaction[] = DEMO_ENTRIES.map((entry, index) => ({
    id: `demo-${index + 1}`,
    date: addDaysISO(reference, -entry.daysAgo),
    type: entry.type,
    category: entry.category,
    amount: entry.amount,
    note: entry.note,
    createdAt: `${addDaysISO(reference, -entry.daysAgo)}T12:00:00.000Z`,
  }))

  return {
    version: 1,
    isDemo: true,
    transactions,
    goal: {
      name: 'Wireless headphones',
      target: 9000,
      targetDate: addDaysISO(reference, 30),
      createdAt: addDaysISO(reference, -25),
    },
  }
}
