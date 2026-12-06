import { Check } from 'lucide-react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message ? (
        <div className="toast">
          <span className="toast__icon" aria-hidden="true">
            <Check size={16} strokeWidth={2.5} />
          </span>
          <span>{message}</span>
        </div>
      ) : null}
    </div>
  )
}
