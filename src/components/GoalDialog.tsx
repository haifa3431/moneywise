import { useEffect, useId, useState, type FormEvent } from 'react'
import { CalendarDays, Target } from 'lucide-react'
import type { SavingsGoal } from '../types'
import { addDaysISO, todayISO } from '../lib/date'
import { hasErrors, validateGoal, type GoalErrors, type GoalFormValues } from '../lib/validation'
import { Modal } from './Modal'

export interface GoalFormOutput {
  name: string
  target: number
  targetDate: string
}

interface GoalDialogProps {
  open: boolean
  initial: SavingsGoal | null
  onClose: () => void
  onSave: (goal: GoalFormOutput) => void
}

function buildInitialValues(
  initial: SavingsGoal | null,
  today: string,
): GoalFormValues {
  if (initial) {
    return {
      name: initial.name,
      target: String(initial.target),
      targetDate: initial.targetDate,
    }
  }

  return {
    name: '',
    target: '',
    targetDate: addDaysISO(today, 30),
  }
}

const TARGET_PRESETS = [1000, 2500, 5000]

export function GoalDialog({ open, initial, onClose, onSave }: GoalDialogProps) {
  const today = todayISO()
  const [values, setValues] = useState<GoalFormValues>(() =>
    buildInitialValues(initial, today),
  )
  const [errors, setErrors] = useState<GoalErrors>({})
  const [attempted, setAttempted] = useState(false)
  const baseId = useId()
  const nameId = `${baseId}-name`
  const targetId = `${baseId}-target`
  const dateId = `${baseId}-date`

  useEffect(() => {
    if (!open) return
    setValues(buildInitialValues(initial, today))
    setErrors({})
    setAttempted(false)
  }, [open, initial, today])

  function updateField<K extends keyof GoalFormValues>(
    field: K,
    value: GoalFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateGoal(values, today)
    setErrors(nextErrors)
    setAttempted(true)

    if (hasErrors(nextErrors)) {
      const firstField = Object.keys(nextErrors)[0]
      window.setTimeout(() => {
        document.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus()
      }, 0)
      return
    }

    onSave({
      name: values.name.trim() || 'My savings goal',
      target: Number(Number(values.target).toFixed(2)),
      targetDate: values.targetDate,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit savings goal' : 'Set a savings goal'}
      description="Your current balance counts toward this goal. Pick something worth saving for."
      className="modal--form modal--goal"
    >
      <form className="goal-form" onSubmit={handleSubmit} noValidate>
        {attempted && hasErrors(errors) ? (
          <p className="form-alert" role="alert">
            Check the highlighted fields below.
          </p>
        ) : null}

        <div className="form-field">
          <label htmlFor={nameId}>
            What are you saving for? <span className="field-hint">(optional)</span>
          </label>
          <div className={`input-with-icon${errors.name ? ' input--error' : ''}`}>
            <Target size={17} aria-hidden="true" />
            <input
              id={nameId}
              name="name"
              type="text"
              maxLength={60}
              placeholder="New headphones"
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
            />
          </div>
          {errors.name ? (
            <p className="field-error" id={`${nameId}-error`}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor={targetId}>Target amount (₹)</label>
          <div className={`amount-input${errors.target ? ' amount-input--error' : ''}`}>
            <span aria-hidden="true">₹</span>
            <input
              id={targetId}
              name="target"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="5,000"
              value={values.target}
              onChange={(event) => updateField('target', event.target.value)}
              aria-invalid={Boolean(errors.target)}
              aria-describedby={errors.target ? `${targetId}-error` : undefined}
              autoFocus
            />
          </div>
          {errors.target ? (
            <p className="field-error" id={`${targetId}-error`}>
              {errors.target}
            </p>
          ) : (
            <div className="preset-row">
              {TARGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="preset-chip"
                  onClick={() => updateField('target', String(preset))}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={dateId}>Save it by</label>
          <div className={`input-with-icon${errors.targetDate ? ' input--error' : ''}`}>
            <CalendarDays size={17} aria-hidden="true" />
            <input
              id={dateId}
              name="targetDate"
              type="date"
              min={today}
              value={values.targetDate}
              onChange={(event) => updateField('targetDate', event.target.value)}
              aria-invalid={Boolean(errors.targetDate)}
              aria-describedby={errors.targetDate ? `${dateId}-error` : undefined}
            />
          </div>
          {errors.targetDate ? (
            <p className="field-error" id={`${dateId}-error`}>
              {errors.targetDate}
            </p>
          ) : null}
        </div>

        <div className="goal-form__note">
          <span aria-hidden="true">i</span>
          <p>Money in minus money out becomes your savings progress.</p>
        </div>

        <div className="modal__actions">
          <button type="button" className="button button--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button--primary">
            {initial ? 'Save goal' : 'Create goal'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
