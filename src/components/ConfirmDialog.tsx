import { useId, useRef } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const descriptionId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      describedById={descriptionId}
      className="modal--compact"
      initialFocusRef={cancelRef}
    >
      <div className="confirm">
        <div className="confirm__icon" aria-hidden="true">
          <AlertTriangle size={22} />
        </div>
        <p className="confirm__text" id={descriptionId}>
          {description}
        </p>
        <div className="modal__actions">
          <button
            ref={cancelRef}
            type="button"
            className="button button--ghost"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
