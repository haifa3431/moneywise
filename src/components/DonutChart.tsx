import { CATEGORY_META } from '../data/categories'
import type { CategorySpending } from '../lib/finance'
import { formatCurrency, formatPercent } from '../lib/money'

interface DonutChartProps {
  data: CategorySpending[]
  onInspectCategory: (category: CategorySpending['category']) => void
}

const SIZE = 196
const STROKE = 24
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function DonutChart({ data, onInspectCategory }: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.amount, 0)

  const segments = data.map((item, index) => {
    const length = item.share * CIRCUMFERENCE
    const visibleLength = Math.max(length - 4, 1)
    const offset = -data
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.share * CIRCUMFERENCE, 0)

    return {
      ...item,
      dashArray: `${visibleLength} ${CIRCUMFERENCE - visibleLength}`,
      dashOffset: offset,
      color: CATEGORY_META[item.category].color,
    }
  })

  return (
    <div className="donut-layout">
      <div className="donut-wrap">
        <svg
          className="donut"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={
            total > 0
              ? `Spending by category. Total ${formatCurrency(total)}. ${data
                  .map(
                    (item) =>
                      `${CATEGORY_META[item.category].label} ${formatPercent(item.share)}`,
                  )
                  .join(', ')}.`
              : 'No spending recorded yet.'
          }
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--line-soft)"
            strokeWidth={STROKE}
          />
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {segments.map((segment) => (
              <circle
                key={segment.category}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={segment.color}
                strokeWidth={STROKE}
                strokeDasharray={segment.dashArray}
                strokeDashoffset={segment.dashOffset}
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
        <div className="donut__center" aria-hidden="true">
          <span className="donut__label">Total spent</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>

      {data.length > 0 ? (
        <ul className="donut-legend" aria-label="Spending categories">
          {data.map((item) => {
            const meta = CATEGORY_META[item.category]
            return (
              <li key={item.category}>
                <button
                  type="button"
                  className="donut-legend__button"
                  onClick={() => onInspectCategory(item.category)}
                  aria-label={`Show ${meta.label} spending: ${formatCurrency(item.amount)}, ${formatPercent(item.share)}`}
                >
                  <span
                    className="donut-legend__dot"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <span className="donut-legend__name">{meta.label}</span>
                  <span className="donut-legend__value">
                    {formatCurrency(item.amount)}
                  </span>
                  <span className="donut-legend__share">
                    {formatPercent(item.share)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="empty-copy">
          <p>No expenses yet.</p>
          <p>Your category chart will appear after your first spend.</p>
        </div>
      )}
    </div>
  )
}
