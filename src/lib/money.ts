const wholeRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const rupeesWithPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const compactRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  const formatter = Number.isInteger(safeAmount) ? wholeRupees : rupeesWithPaise
  return formatter.format(safeAmount)
}

export function formatCompactCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return compactRupees.format(safeAmount)
}

export function formatSignedCurrency(amount: number, type: 'income' | 'expense'): string {
  const sign = type === 'income' ? '+' : '−'
  return `${sign}${formatCurrency(Math.abs(amount))}`
}

export function formatPercent(value: number, fractionDigits = 0): string {
  const safeValue = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat('en-IN', {
    style: 'percent',
    maximumFractionDigits: fractionDigits,
  }).format(safeValue)
}
