import { describe, expect, it } from 'vitest'
import type { EntryFormValues, GoalFormValues } from './validation'
import { hasErrors, toTransactionInput, validateEntry, validateGoal } from './validation'

const TODAY = '2026-12-06'

function entry(overrides: Partial<EntryFormValues> = {}): EntryFormValues {
  return {
    date: TODAY,
    type: 'expense',
    category: 'Food & snacks',
    amount: '125.50',
    note: 'Lunch',
    ...overrides,
  }
}

function goal(overrides: Partial<GoalFormValues> = {}): GoalFormValues {
  return {
    name: 'Headphones',
    target: '2500',
    targetDate: '2027-01-05',
    ...overrides,
  }
}

describe('entry validation', () => {
  it('accepts a complete, positive entry', () => {
    const errors = validateEntry(entry(), TODAY)

    expect(hasErrors(errors)).toBe(false)
    expect(toTransactionInput(entry())).toEqual({
      date: TODAY,
      type: 'expense',
      category: 'Food & snacks',
      amount: 125.5,
      note: 'Lunch',
    })
  })

  it('rejects future dates', () => {
    expect(validateEntry(entry({ date: '2026-12-07' }), TODAY).date).toBe(
      'Future dates are not allowed.',
    )
  })

  it('rejects zero, negative, and malformed amounts', () => {
    expect(validateEntry(entry({ amount: '0' }), TODAY).amount).toContain(
      'greater than',
    )
    expect(validateEntry(entry({ amount: '-5' }), TODAY).amount).toContain('numbers only')
    expect(validateEntry(entry({ amount: '1.234' }), TODAY).amount).toContain(
      '2 decimal places',
    )
  })

  it('rejects a category from the wrong direction', () => {
    expect(
      validateEntry(entry({ type: 'income', category: 'Food & snacks' }), TODAY)
        .category,
    ).toContain('matches')
  })

  it('caps notes at 80 characters', () => {
    expect(validateEntry(entry({ note: 'x'.repeat(81) }), TODAY).note).toContain(
      '80 characters',
    )
  })
})

describe('goal validation', () => {
  it('accepts a goal with a future target date', () => {
    expect(hasErrors(validateGoal(goal(), TODAY))).toBe(false)
  })

  it('requires a positive target', () => {
    expect(validateGoal(goal({ target: '' }), TODAY).target).toBe(
      'Enter a target amount.',
    )
    expect(validateGoal(goal({ target: '0' }), TODAY).target).toContain(
      'greater than',
    )
  })

  it('rejects dates before today', () => {
    expect(validateGoal(goal({ targetDate: '2026-12-05' }), TODAY).targetDate).toBe(
      'Choose today or a future date.',
    )
  })

  it('allows a goal due today', () => {
    expect(validateGoal(goal({ targetDate: TODAY }), TODAY).targetDate).toBeUndefined()
  })
})
