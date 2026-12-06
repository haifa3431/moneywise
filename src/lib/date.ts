const DAY_MS = 86_400_000
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function utcDayStamp(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function parseISODate(value: string): Date | null {
  if (!ISO_DATE_PATTERN.test(value)) return null

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day, 12, 0, 0, 0)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function isValidISODate(value: string): boolean {
  return parseISODate(value) !== null
}

export function addDaysISO(value: string, days: number): string {
  const date = parseISODate(value)
  if (!date) return value
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/**
 * Whole calendar days between two ISO dates. Positive means `to` is later.
 */
export function differenceInCalendarDays(from: string, to: string): number {
  const fromDate = parseISODate(from)
  const toDate = parseISODate(to)
  if (!fromDate || !toDate) return 0
  return Math.round((utcDayStamp(toDate) - utcDayStamp(fromDate)) / DAY_MS)
}

/**
 * "This week" is the last 7 calendar days, including today and the 6 days before.
 */
export function isWithinLastDays(
  date: string,
  days: number,
  reference = todayISO(),
): boolean {
  const difference = differenceInCalendarDays(date, reference)
  return difference >= 0 && difference < days
}

export function formatDateLabel(
  value: string,
  reference = todayISO(),
): string {
  if (!isValidISODate(value)) return value

  const difference = differenceInCalendarDays(value, reference)
  if (difference === 0) return 'Today'
  if (difference === 1) return 'Yesterday'

  const date = parseISODate(value)
  if (!date) return value
  const sameYear = date.getFullYear() === parseISODate(reference)?.getFullYear()

  return new Intl.DateTimeFormat('en-IN', {
    weekday: difference < 7 ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  }).format(date)
}

export function formatFullDate(value: string): string {
  const date = parseISODate(value)
  if (!date) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDayAndMonth(value: string): string {
  const date = parseISODate(value)
  if (!date) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatToday(reference = todayISO()): string {
  const date = parseISODate(reference)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}
