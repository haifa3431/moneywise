import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY, loadFinanceState, saveFinanceState } from './storage'
import { createEmptyState } from './finance'

const store = new Map<string, string>()

const localStorageMock: Storage = {
  get length() {
    return store.size
  },
  clear: () => store.clear(),
  getItem: (key) => store.get(key) ?? null,
  key: (index) => [...store.keys()][index] ?? null,
  removeItem: (key) => {
    store.delete(key)
  },
  setItem: (key, value) => {
    store.set(key, value)
  },
}

beforeEach(() => {
  store.clear()
  vi.stubGlobal('window', { localStorage: localStorageMock })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('local storage', () => {
  it('seeds demo data only when storage is empty', () => {
    const loaded = loadFinanceState()

    expect(loaded.isDemo).toBe(true)
    expect(loaded.transactions.length).toBeGreaterThan(0)
    expect(loaded.goal).not.toBeNull()
  })

  it('round-trips an empty tracker without bringing the demo back', () => {
    const empty = createEmptyState()

    expect(saveFinanceState(empty)).toBe(true)
    expect(loadFinanceState()).toEqual(empty)
  })

  it('falls back to an empty state when stored JSON is corrupt', () => {
    store.set(STORAGE_KEY, '{not json')

    expect(loadFinanceState()).toEqual(createEmptyState())
  })

  it('drops invalid entries and repairs a partial goal', () => {
    store.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        isDemo: true,
        transactions: [
          {
            id: 'valid',
            date: '2026-12-06',
            type: 'income',
            category: 'Gift',
            amount: 50,
            note: 'Birthday money',
            createdAt: '2026-12-06T10:00:00.000Z',
          },
          {
            id: 'wrong-category',
            date: '2026-12-06',
            type: 'income',
            category: 'Food & snacks',
            amount: 50,
            note: '',
            createdAt: '2026-12-06T10:00:00.000Z',
          },
          {
            id: 'negative',
            date: '2026-12-06',
            type: 'expense',
            category: 'Books',
            amount: -5,
            note: '',
            createdAt: '2026-12-06T10:00:00.000Z',
          },
        ],
        goal: {
          name: '   ',
          target: 1000,
          targetDate: '2027-01-05',
          createdAt: 'not-a-date',
        },
      }),
    )

    const loaded = loadFinanceState()

    expect(loaded.transactions.map((transaction) => transaction.id)).toEqual([
      'valid',
    ])
    expect(loaded.goal).toMatchObject({
      name: 'My savings goal',
      target: 1000,
      targetDate: '2027-01-05',
      createdAt: '2027-01-05',
    })
  })

  it('rejects an unsupported storage version', () => {
    store.set(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        isDemo: false,
        transactions: [],
        goal: null,
      }),
    )

    expect(loadFinanceState()).toEqual(createEmptyState())
  })
})
