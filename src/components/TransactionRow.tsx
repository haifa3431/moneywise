import { Pencil, Trash2 } from 'lucide-react'
import { CATEGORY_META } from '../data/categories'
import { formatDateLabel } from '../lib/date'
import { formatSignedCurrency } from '../lib/money'
import type { Transaction } from '../types'

interface TransactionRowProps {
  transaction: Transaction
  today: string
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
  compact?: boolean
}

export function TransactionRow({
  transaction,
  today,
  onEdit,
  onDelete,
  compact = false,
}: TransactionRowProps) {
  const meta = CATEGORY_META[transaction.category]
  const Icon = meta.icon
  const description = transaction.note.trim() || meta.label
  const amountLabel = formatSignedCurrency(transaction.amount, transaction.type)
  const typeLabel = transaction.type === 'income' ? 'Money in' : 'Money out'

  return (
    <article className={`transaction-row${compact ? ' transaction-row--compact' : ''}`}>
      <span
        className="transaction-row__icon"
        style={{ backgroundColor: meta.tint, color: meta.color }}
        aria-hidden="true"
      >
        <Icon size={18} strokeWidth={2} />
      </span>

      <div className="transaction-row__copy">
        <p className="transaction-row__note">{description}</p>
        <p className="transaction-row__meta">
          <span>{meta.label}</span>
          <span className="meta-dot" aria-hidden="true" />
          <span>{formatDateLabel(transaction.date, today)}</span>
        </p>
      </div>

      <span
        className={`transaction-row__amount transaction-row__amount--${transaction.type}`}
      >
        <span className="sr-only">{typeLabel}: </span>
        {amountLabel}
      </span>

      <div className="transaction-row__actions">
        <button
          type="button"
          className="icon-button icon-button--small"
          onClick={() => onEdit(transaction)}
          aria-label={`Edit ${description}, ${amountLabel}, ${formatDateLabel(transaction.date, today)}`}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button icon-button--small icon-button--danger"
          onClick={() => onDelete(transaction)}
          aria-label={`Delete ${description}, ${amountLabel}, ${formatDateLabel(transaction.date, today)}`}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
