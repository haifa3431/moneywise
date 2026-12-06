interface ProgressBarProps {
  value: number
  label: string
  tone?: 'green' | 'lime' | 'coral'
}

export function ProgressBar({ value, label, tone = 'green' }: ProgressBarProps) {
  const percentage = Math.round(Math.max(0, Math.min(1, value)) * 100)

  return (
    <div
      className={`progress-bar progress-bar--${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      aria-valuetext={`${percentage}%`}
    >
      <span style={{ width: `${percentage}%` }} />
    </div>
  )
}
