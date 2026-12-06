import { isCategoryForType } from '../data/categories'
import type { Category, EntryType, TransactionInput } from '../types'
import { isValidISODate } from './date'

export interface EntryFormValues {
  date: string
  type: EntryType
  category: Category
  amount: string
  note: string
}

export type EntryErrors = Partial<Record<'date' | 'type' | 'category' | 'amount' | 'note', string>>

export interface GoalFormValues {
  name: string
  target: string
  targetDate: string
}

export type GoalErrors = Partial<Record<'name' | 'target' | 'targetDate', string>>

const POSITIVE_MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/
export const MAX_AMOUNT = 10_000_000

export function validateEntry(
  values: EntryFormValues,
  today: string,
): EntryErrors {
  const errors: EntryErrors = {}

  if (!values.date.trim()) {
    errors.date = 'Choose a date for this entry.'
  } else if (!isValidISODate(values.date)) {
    errors.date = 'Enter a real calendar date.'
  } else if (values.date > today) {
    errors.date = 'Future dates are not allowed.'
  }

  if (values.type !== 'income' && values.type !== 'expense') {
    errors.type = 'Choose money in or money out.'
  }

  if (!isCategoryForType(values.category, values.type)) {
    errors.category = 'Choose a category that matches the entry type.'
  }

  const amountText = values.amount.trim()
  if (!amountText) {
    errors.amount = 'Enter an amount.'
  } else if (!POSITIVE_MONEY_PATTERN.test(amountText)) {
    errors.amount = 'Use numbers only, with up to 2 decimal places.'
  } else {
    const amount = Number(amountText)
    if (!Number.isFinite(amount) || amount <= 0) {
      errors.amount = 'Amount must be greater than ₹0.'
    } else if (amount > MAX_AMOUNT) {
      errors.amount = 'Amount is too large for this tracker.'
    }
  }

  if (values.note.length > 80) {
    errors.note = 'Keep the note under 80 characters.'
  }

  return errors
}

export function validateGoal(values: GoalFormValues, today: string): GoalErrors {
  const errors: GoalErrors = {}

  if (values.name.trim().length > 60) {
    errors.name = 'Keep the goal name under 60 characters.'
  }

  const targetText = values.target.trim()
  if (!targetText) {
    errors.target = 'Enter a target amount.'
  } else if (!POSITIVE_MONEY_PATTERN.test(targetText)) {
    errors.target = 'Use numbers only, with up to 2 decimal places.'
  } else {
    const target = Number(targetText)
    if (!Number.isFinite(target) || target <= 0) {
      errors.target = 'Target must be greater than ₹0.'
    } else if (target > MAX_AMOUNT) {
      errors.target = 'Target is too large for this tracker.'
    }
  }

  if (!values.targetDate.trim()) {
    errors.targetDate = 'Choose a target date.'
  } else if (!isValidISODate(values.targetDate)) {
    errors.targetDate = 'Enter a real calendar date.'
  } else if (values.targetDate < today) {
    errors.targetDate = 'Choose today or a future date.'
  }

  return errors
}

export function toTransactionInput(values: EntryFormValues): TransactionInput {
  return {
    date: values.date,
    type: values.type,
    category: values.category,
    amount: Number(Number(values.amount).toFixed(2)),
    note: values.note.trim(),
  }
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}
