import type { ReactNode } from 'react'
import {
  History,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react'
import type { View } from '../types'

interface AppShellProps {
  view: View
  onNavigate: (view: View) => void
  onAddEntry: () => void
  onStartFresh: () => void
  isDemo: boolean
  children: ReactNode
}

const NAV_ITEMS = [
  { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
  { id: 'history' as const, label: 'History', icon: History },
  { id: 'goal' as const, label: 'Goal', icon: Target },
]

function Brand() {
  return (
    <div className="brand">
      <span className="brand__mark" aria-hidden="true">
        <Wallet size={21} strokeWidth={2.2} />
      </span>
      <span className="brand__copy">
        <strong>MoneyWise</strong>
        <span>pocket money, planned</span>
      </span>
    </div>
  )
}

export function AppShell({
  view,
  onNavigate,
  onAddEntry,
  onStartFresh,
  isDemo,
  children,
}: AppShellProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="app-shell">
        <aside className="sidebar">
          <Brand />

          <nav className="sidebar__nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link${view === item.id ? ' nav-link--active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                  aria-current={view === item.id ? 'page' : undefined}
                >
                  <Icon size={19} aria-hidden="true" />
                  <span>{item.label}</span>
                  {view === item.id ? (
                    <span className="nav-link__dot" aria-hidden="true" />
                  ) : null}
                </button>
              )
            })}
          </nav>

          <button type="button" className="sidebar__add" onClick={onAddEntry}>
            <Plus size={18} aria-hidden="true" />
            Add entry
          </button>

          <div className="sidebar__note">
            <span className="sidebar__note-icon" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <div>
              <strong>Saved on this device</strong>
              <p>No account, no server. Your entries stay in this browser.</p>
            </div>
          </div>
        </aside>

        <div className="app-main">
          <header className="mobile-header">
            <Brand />
            <button
              type="button"
              className="mobile-add"
              onClick={onAddEntry}
              aria-label="Add a new entry"
            >
              <Plus size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="page-wrap">
            {isDemo ? (
              <div className="demo-banner">
                <span className="demo-banner__icon" aria-hidden="true">
                  <Sparkles size={17} />
                </span>
                <p>
                  <strong>You’re exploring sample data.</strong> These entries are
                  fictional. Clear them when you’re ready to start your own tracker.
                </p>
                <button type="button" onClick={onStartFresh}>
                  Start fresh
                </button>
              </div>
            ) : null}

            {children}
          </div>
        </div>
      </div>

      <nav className="bottom-nav" aria-label="Mobile primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav__link${view === item.id ? ' bottom-nav__link--active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={view === item.id ? 'page' : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
