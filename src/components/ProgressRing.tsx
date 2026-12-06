import type { CSSProperties } from 'react'

interface ProgressRingProps {
  progress: number
  label: string
  size?: 'small' | 'large'
  tone?: 'lime' | 'green'
}

export function ProgressRing({
  progress,
  label,
  size = 'small',
  tone = 'lime',
}: ProgressRingProps) {
  const percentage = Math.round(progress * 100)

  return (
    <div
      className={`progress-ring progress-ring--${size} progress-ring--${tone}`}
      style={{ '--ring-progress': `${Math.max(0, Math.min(100, progress * 100))}%` } as CSSProperties}
      role="img"
      aria-label={`${label}: ${percentage}% complete`}
    >
      <div className="progress-ring__inner" aria-hidden="true">
        <strong>{percentage}%</strong>
        <span>saved</span>
      </div>
    </div>
  )
}
