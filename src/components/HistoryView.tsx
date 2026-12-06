import { useMemo, type Dispatch, type SetStateAction } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ReceiptText,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { CATEGORY_META } from '../data/categories'
import { filterTransactions } from '../lib/finance'
import { formatToday } from '../lib/date'
import { formatCurrency } from '../lib/money'
import type { Category, Transaction, TransactionFilters } from '../types'
import { TransactionRow } from './TransactionRow'

interface HistoryViewProps {
  transactions: Transaction[]
  filters: TransactionFilters
  setFilters: Dispatch<SetStateAction<TransactionFilters>>
  today: string
  onAddEntry: () => void
  onEditEntry: (transaction: Transaction) => void
  onDeleteEntry: (transaction: Transaction) => void
}

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as Category[]

export function HistoryView({
  transactions,
  filters,
  setFilters,
  today,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
}: HistoryViewProps) {
  const filtered = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters],
  )

  const filteredTotals = useMemo(
    () =>
      filtered.reduce(
        (totals, transaction) => {
          if (transaction.type === 'income') totals.income += transaction.amount
          else totals.expense += transaction.amount
          return totals
        },
        { income: 0, expense: 0 },
      ),
    [filtered],
  )

  const filtersActive = Boolean(
    filters.query ||
      filters.type !== 'all' ||
      filters.category !== 'all' ||
      filters.from ||
      filters.to,
  )

  function updateFilter<K extends keyof TransactionFilters>(
    field: K,
    value: TransactionFilters[K],
  ) {
    setFilters((current) => {
      const next = { ...current, [field]: value }
      if (field === 'from' && value && current.to && String(value) > current.to) {
        next.to = String(value)
      }
      if (field === 'to' && value && current.from && String(value) < current.from) {
        next.from = String(value)
      }
      return next
    })
  }

  function clearFilters() {
    setFilters({
      query: '',
      type: 'all',
      category: 'all',
      from: '',
      to: '',
    })
  }

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <header className="page-heading">
        <div>
          <p className="date-line">{formatToday(today)}</p>
          <h1>Every entry, in one place</h1>
          <p className="page-subtitle">
            Search, filter, and correct anything you have saved.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="button button--primary" onClick={onAddEntry}>
            <Plus size={17} aria-hidden="true" />
            Add entry
          </button>
        </div>
      </header>

      <section className="filter-panel" aria-labelledby="filter-heading">
        <div className="filter-panel__heading">
          <div>
            <h2 id="filter-heading">
              <SlidersHorizontal size={18} aria-hidden="true" />
              Find an entry
            </h2>
            <p>Filter by category, direction, date, or a word from the note.</p>
          </div>
          {filtersActive ? (
            <button type="button" className="text-link" onClick={clearFilters}>
              <X size={15} aria-hidden="true" />
              Clear filters
            </button>
          ) : null}
        </div>

        <div className="filter-panel__controls">
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <label className="sr-only" htmlFor="transaction-search">
              Search entries
            </label>
            <input
              id="transaction-search"
              type="search"
              placeholder="Search notes or categories"
              value={filters.query}
              onChange={(event) => updateFilter('query', event.target.value)}
            />
            {filters.query ? (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => updateFilter('query', '')}
                aria-label="Clear search"
              >
                <X size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="segmented-control segmented-control--filter" role="group" aria-label="Money direction">
            {(['all', 'income', 'expense'] as const).map((type) => (
              <button
                key={type}
                type="button"
                className={`segment-button${filters.type === type ? ' segment-button--active' : ''}`}
                onClick={() => updateFilter('type', type)}
                aria-pressed={filters.type === type}
              >
                {type === 'all' ? 'All' : type === 'income' ? 'Money in' : 'Money out'}
              </button>
            ))}
          </div>

          <div className="filter-grid">
            <div className="form-field">
              <label htmlFor="category-filter">Category</label>
              <select
                id="category-filter"
                value={filters.category}
                onChange={(event) =>
                  updateFilter('category', event.target.value as Category | 'all')
                }
              >
                <option value="all">All categories</option>
                {ALL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_META[category].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="from-filter">From</label>
              <input
                id="from-filter"
                type="date"
                max={filters.to || today}
                value={filters.from}
                onChange={(event) => updateFilter('from', event.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="to-filter">To</label>
              <input
                id="to-filter"
                type="date"
                min={filters.from || undefined}
                max={today}
                value={filters.to}
                onChange={(event) => updateFilter('to', event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="history-results" aria-labelledby="results-heading">
        <div className="history-results__summary">
          <div>
            <h2 id="results-heading">Saved history</h2>
            <p>
              Showing <strong>{filtered.length}</strong> of{' '}
              <strong>{transactions.length}</strong>{' '}
              {transactions.length === 1 ? 'entry' : 'entries'}
              {filtersActive ? ' after filters' : ', newest first'}.
            </p>
          </div>
          <div className="history-totals" aria-label="Filtered totals">
            <span className="history-total history-total--in">
              <ArrowDownLeft size={15} aria-hidden="true" />
              {formatCurrency(filteredTotals.income)}
            </span>
            <span className="history-total history-total--out">
              <ArrowUpRight size={15} aria-hidden="true" />
              {formatCurrency(filteredTotals.expense)}
            </span>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="transaction-list">
            {filtered.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                today={today}
                onEdit={onEditEntry}
                onDelete={onDeleteEntry}
              />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state empty-state--history">
            <span className="empty-state__icon" aria-hidden="true">
              <ReceiptText size={24} />
            </span>
            <h3>Your history is waiting.</h3>
            <p>Add pocket money, a snack, a bus fare, or anything else.</p>
            <button type="button" className="button button--primary" onClick={onAddEntry}>
              Add your first entry
            </button>
          </div>
        ) : (
          <div className="empty-state empty-state--history">
            <span className="empty-state__icon" aria-hidden="true">
              <Search size={24} />
            </span>
            <h3>No entries match those filters.</h3>
            <p>Try a different category or a wider date range.</p>
            <button type="button" className="button button--ghost" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <p className="page-footnote">
        Entries are stored in this browser using local storage. Clearing site data
        will remove them.
      </p>
    </main>
  )
}
