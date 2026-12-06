import { describe, expect, it } from 'vitest'
import {
  addDaysISO,
  differenceInCalendarDays,
  formatDateLabel,
  isValidISODate,
  parseISODate,
  toISODate,
} from './date'

describe('date helpers', () => {
  it('round-trips real calendar dates', () => {
    const date = new Date(2026, 11, 6, 12)
    expect(toISODate(date)).toBe('2026-12-06')
    expect(isValidISODate('2026-12-06')).toBe(true)
    expect(parseISODate('2026-12-06')).not.toBeNull()
  })

  it('rejects impossible dates and malformed input', () => {
    expect(isValidISODate('2026-02-29')).toBe(false)
    expect(isValidISODate('2024-02-29')).toBe(true)
    expect(isValidISODate('06-12-2026')).toBe(false)
    expect(isValidISODate('')).toBe(false)
  })

  it('measures whole calendar days across month boundaries', () => {
    expect(differenceInCalendarDays('2026-11-29', '2026-12-06')).toBe(7)
    expect(differenceInCalendarDays('2026-12-06', '2026-11-29')).toBe(-7)
    expect(addDaysISO('2026-11-30', 6)).toBe('2026-12-06')
  })

  it('labels today, yesterday, and earlier dates', () => {
    expect(formatDateLabel('2026-12-06', '2026-12-06')).toBe('Today')
    expect(formatDateLabel('2026-12-05', '2026-12-06')).toBe('Yesterday')
    expect(formatDateLabel('2026-11-29', '2026-12-06')).toContain('Nov')
  })
})
