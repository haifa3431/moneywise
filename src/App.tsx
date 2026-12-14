import { useEffect, useMemo, useState } from 'react'
import { AppShell } from './components/AppShell'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Dashboard } from './components/Dashboard'
import { EntryDialog } from './components/EntryDialog'
import { GoalDialog, type GoalFormOutput } from './components/GoalDialog'
import { GoalView } from './components/GoalView'
import { HistoryView } from './components/HistoryView'
import { Toast } from './components/Toast'
import { todayISO } from './lib/date'
import {
  calculateGoalProgress,
  calculateTotals,
  createEmptyState,
  getCategorySpending,
  getNoSpendDays,
  getSavingsPace,
  getWeekComparison,
  sortTransactions,
} from './lib/finance'
import { buildInsights } from './lib/insights'
import { formatCurrency } from './lib/money'
import { loadFinanceState, saveFinanceState } from './lib/storage'
import type {
  Category,
  FinanceState,
  Transaction,
  TransactionFilters,
  TransactionInput,
  View,
} from './types'

const EMPTY_FILTERS: TransactionFilters = {
  query: '',
  type: 'all',
  category: 'all',
  from: '',
  to: '',
}

const VIEW_TITLES: Record<View, string> = {
  overview: 'MoneyWise — pocket money and savings tracker',
  history: 'History — MoneyWise',
  goal: 'Savings goal — MoneyWise',
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function App() {
  const [state, setState] = useState<FinanceState>(() => loadFinanceState())
  const [view, setView] = useState<View>('overview')
  const [filters, setFilters] = useState<TransactionFilters>(EMPTY_FILTERS)
  const [entryDialog, setEntryDialog] = useState<{
    open: boolean
    transaction: Transaction | null
  }>({ open: false, transaction: null })
  const [entrySequence, setEntrySequence] = useState(0)
  const [goalDialogOpen, setGoalDialogOpen] = useState(false)
  const [goalSequence, setGoalSequence] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)
  const [clearDemoOpen, setClearDemoOpen] = useState(false)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const today = todayISO()

  useEffect(() => {
    saveFinanceState(state)
  }, [state])

  useEffect(() => {
    document.title = VIEW_TITLES[view]
  }, [view])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const transactions = useMemo(
    () => sortTransactions(state.transactions),
    [state.transactions],
  )
  const totals = useMemo(
    () => calculateTotals(state.transactions, today),
    [state.transactions, today],
  )
  const spending = useMemo(
    () => getCategorySpending(state.transactions),
    [state.transactions],
  )
  const goalProgress = useMemo(
    () => calculateGoalProgress(state.goal, totals.balance, today),
    [state.goal, totals.balance, today],
  )
  const week = useMemo(
    () => getWeekComparison(state.transactions, today),
    [state.transactions, today],
  )
  const noSpendDays = useMemo(
    () => getNoSpendDays(state.transactions, today),
    [state.transactions, today],
  )
  const pace = useMemo(
    () => getSavingsPace(state.goal, goalProgress, today),
    [state.goal, goalProgress, today],
  )
  const topCategory = spending[0] ?? null
  const insights = useMemo(
    () =>
      buildInsights({
        totals,
        topCategory,
        goalProgress,
        week,
        noSpendDays,
        pace,
      }),
    [totals, topCategory, goalProgress, week, noSpendDays, pace],
  )

  function showToast(message: string) {
    setToast({ id: Date.now() + Math.random(), message })
  }

  function navigate(nextView: View) {
    setView(nextView)
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0 })
      document.getElementById('main-content')?.focus({ preventScroll: true })
    })
  }

  function openAddEntry() {
    setEntrySequence((sequence) => sequence + 1)
    setEntryDialog({ open: true, transaction: null })
  }

  function openEditEntry(transaction: Transaction) {
    setEntrySequence((sequence) => sequence + 1)
    setEntryDialog({ open: true, transaction })
  }

  function openGoalDialog() {
    setGoalSequence((sequence) => sequence + 1)
    setGoalDialogOpen(true)
  }

  function closeEntryDialog() {
    setEntryDialog((current) => ({ ...current, open: false }))
  }

  function saveEntry(input: TransactionInput) {
    const editing = entryDialog.transaction

    setState((current) => {
      if (editing) {
        return {
          ...current,
          transactions: current.transactions.map((transaction) =>
            transaction.id === editing.id ? { ...transaction, ...input } : transaction,
          ),
        }
      }

      const newTransaction: Transaction = {
        ...input,
        id: createId(),
        createdAt: new Date().toISOString(),
      }

      return {
        ...current,
        transactions: [...current.transactions, newTransaction],
      }
    })

    showToast(editing ? 'Entry updated. Totals and alerts refreshed.' : 'Entry added. Totals and alerts refreshed.')
    closeEntryDialog()
  }

  function saveGoal(goal: GoalFormOutput) {
    const hadGoal = Boolean(state.goal)
    setState((current) => ({
      ...current,
      goal: {
        ...goal,
        createdAt: current.goal?.createdAt ?? new Date().toISOString(),
      },
    }))
    setGoalDialogOpen(false)
    showToast(hadGoal ? 'Goal updated. Your daily target has been recalculated.' : 'Goal created. Your daily savings target is ready.')
  }

  function confirmDelete() {
    if (!deleteTarget) return
    setState((current) => ({
      ...current,
      transactions: current.transactions.filter(
        (transaction) => transaction.id !== deleteTarget.id,
      ),
    }))
    setDeleteTarget(null)
    showToast('Entry deleted. Totals and alerts refreshed.')
  }

  function clearSampleData() {
    setState(createEmptyState())
    setFilters(EMPTY_FILTERS)
    setClearDemoOpen(false)
    setView('overview')
    showToast('Sample data cleared. Your tracker is ready.')
  }

  function inspectCategory(category: Category) {
    setFilters({ ...EMPTY_FILTERS, category })
    navigate('history')
  }

  const deleteDescription = deleteTarget
    ? `${deleteTarget.note.trim() || deleteTarget.category} · ${formatCurrency(deleteTarget.amount)} will be removed from this browser. This cannot be undone.`
    : ''

  return (
    <>
      <AppShell
        view={view}
        onNavigate={navigate}
        onAddEntry={openAddEntry}
        onStartFresh={() => setClearDemoOpen(true)}
        isDemo={state.isDemo}
      >
        <div className="view-transition" key={view}>
          {view === 'overview' ? (
            <Dashboard
              totals={totals}
              spending={spending}
              goalProgress={goalProgress}
              insights={insights}
              transactions={transactions}
              today={today}
              onAddEntry={openAddEntry}
              onEditEntry={openEditEntry}
              onDeleteEntry={setDeleteTarget}
              onEditGoal={openGoalDialog}
              onViewGoal={() => navigate('goal')}
              onViewHistory={() => navigate('history')}
              onInspectCategory={inspectCategory}
            />
          ) : null}

          {view === 'history' ? (
            <HistoryView
              transactions={transactions}
              filters={filters}
              setFilters={setFilters}
              today={today}
              onAddEntry={openAddEntry}
              onEditEntry={openEditEntry}
              onDeleteEntry={setDeleteTarget}
            />
          ) : null}

          {view === 'goal' ? (
            <GoalView
              goalProgress={goalProgress}
              pace={pace}
              today={today}
              onEditGoal={openGoalDialog}
              onAddEntry={openAddEntry}
              onViewHistory={() => navigate('history')}
            />
          ) : null}
        </div>
      </AppShell>

      <EntryDialog
        key={`entry-${entrySequence}`}
        open={entryDialog.open}
        initial={entryDialog.transaction}
        onClose={closeEntryDialog}
        onSave={saveEntry}
      />

      <GoalDialog
        key={`goal-${goalSequence}`}
        open={goalDialogOpen}
        initial={state.goal}
        onClose={() => setGoalDialogOpen(false)}
        onSave={saveGoal}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this entry?"
        description={deleteDescription}
        confirmLabel="Delete entry"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={clearDemoOpen}
        title="Start with a clean tracker?"
        description="This removes the fictional sample entries and sample goal from this browser. Your own entries added later are also removed if you choose this now. This cannot be undone."
        confirmLabel="Clear sample data"
        onConfirm={clearSampleData}
        onClose={() => setClearDemoOpen(false)}
      />

      <Toast message={toast?.message ?? null} />
    </>
  )
}
