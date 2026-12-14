import { useId, useRef, useState, type FormEvent } from 'react'
import { ArrowDownLeft, ArrowUpRight, CalendarDays, Check, StickyNote } from 'lucide-react'
import { CATEGORY_META, getCategoriesFor } from '../data/categories'
import type { Category, EntryType, Transaction, TransactionInput } from '../types'
import { hasErrors, toTransactionInput, validateEntry, type EntryErrors, type EntryFormValues } from '../lib/validation'
import { todayISO } from '../lib/date'
import { Modal } from './Modal'

interface EntryDialogProps {
  open: boolean
  initial: Transaction | null
  onClose: () => void
  onSave: (input: TransactionInput) => void
}

function buildInitialValues(
  initial: Transaction | null,
  today: string,
): EntryFormValues {
  if (initial) {
    return {
      date: initial.date,
      type: initial.type,
      category: initial.category,
      amount: String(initial.amount),
      note: initial.note,
    }
  }

  return {
    date: today,
    type: 'expense',
    category: 'Food & snacks',
    amount: '',
    note: '',
  }
}

export function EntryDialog({
  open,
  initial,
  onClose,
  onSave,
}: EntryDialogProps) {
  const today = todayISO()
  const [values, setValues] = useState<EntryFormValues>(() =>
    buildInitialValues(initial, today),
  )
  const [errors, setErrors] = useState<EntryErrors>({})
  const [attempted, setAttempted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const amountRef = useRef<HTMLInputElement>(null)
  const baseId = useId()
  const noteId = `${baseId}-note`
  const amountId = `${baseId}-amount`
  const dateId = `${baseId}-date`

  const categories = getCategoriesFor(values.type)

  function updateField<K extends keyof EntryFormValues>(
    field: K,
    value: EntryFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function changeType(type: EntryType) {
    const options = getCategoriesFor(type)
    setValues((current) => ({
      ...current,
      type,
      category: options.includes(current.category) ? current.category : options[0],
    }))
    setErrors((current) => ({ ...current, type: undefined, category: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateEntry(values, today)
    setErrors(nextErrors)
    setAttempted(true)

    if (hasErrors(nextErrors)) {
      const firstField = Object.keys(nextErrors)[0]
      const selector = `[name="${firstField}"]`
      window.setTimeout(() => {
        formRef.current?.querySelector<HTMLElement>(selector)?.focus()
      }, 0)
      return
    }

    onSave(toTransactionInput(values))
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit entry' : 'Add an entry'}
      description={
        initial
          ? 'Update this record and your dashboard will recalculate instantly.'
          : 'Record money in or money out. Every entry stays on this device.'
      }
      className="modal--form"
      initialFocusRef={amountRef}
    >
      <form ref={formRef} className="entry-form" onSubmit={handleSubmit} noValidate>
        {attempted && hasErrors(errors) ? (
          <p className="form-alert" role="alert">
            Check the highlighted fields below.
          </p>
        ) : null}

        <fieldset className="form-fieldset">
          <legend>Money direction</legend>
          <div className="segmented-control">
            <label className={`segment${values.type === 'income' ? ' segment--active' : ''}`}>
              <input
                type="radio"
                name="type"
                value="income"
                checked={values.type === 'income'}
                onChange={() => changeType('income')}
              />
              <ArrowDownLeft size={17} aria-hidden="true" />
              Money in
            </label>
            <label className={`segment${values.type === 'expense' ? ' segment--active' : ''}`}>
              <input
                type="radio"
                name="type"
                value="expense"
                checked={values.type === 'expense'}
                onChange={() => changeType('expense')}
              />
              <ArrowUpRight size={17} aria-hidden="true" />
              Money out
            </label>
          </div>
          {errors.type ? (
            <p className="field-error" id={`${baseId}-type-error`}>
              {errors.type}
            </p>
          ) : null}
        </fieldset>

        <div className="field-row">
          <div className="form-field">
            <label htmlFor={amountId}>
              Amount <span className="field-hint">(₹)</span>
            </label>
            <div className={`amount-input${errors.amount ? ' amount-input--error' : ''}`}>
              <span aria-hidden="true">₹</span>
              <input
                ref={amountRef}
                id={amountId}
                name="amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={values.amount}
                onChange={(event) => updateField('amount', event.target.value)}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? `${amountId}-error` : undefined}
              />
            </div>
            {errors.amount ? (
              <p className="field-error" id={`${amountId}-error`}>
                {errors.amount}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor={dateId}>Date</label>
            <div className={`input-with-icon${errors.date ? ' input--error' : ''}`}>
              <CalendarDays size={17} aria-hidden="true" />
              <input
                id={dateId}
                name="date"
                type="date"
                max={today}
                value={values.date}
                onChange={(event) => updateField('date', event.target.value)}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? `${dateId}-error` : undefined}
              />
            </div>
            {errors.date ? (
              <p className="field-error" id={`${dateId}-error`}>
                {errors.date}
              </p>
            ) : null}
          </div>
        </div>

        <fieldset className="form-fieldset">
          <legend>Category</legend>
          <div className="category-picker">
            {categories.map((category) => {
              const categoryMeta = CATEGORY_META[category as Category]
              const Icon = categoryMeta.icon
              return (
                <label
                  key={category}
                  className={`category-option${values.category === category ? ' category-option--active' : ''}`}
                  style={
                    values.category === category
                      ? {
                          borderColor: categoryMeta.color,
                          backgroundColor: categoryMeta.tint,
                        }
                      : undefined
                  }
                >
                  <input
                    type="radio"
                    name="category"
                    value={category}
                    checked={values.category === category}
                    onChange={() => updateField('category', category)}
                  />
                  <Icon
                    size={17}
                    style={{ color: categoryMeta.color }}
                    aria-hidden="true"
                  />
                  <span>{categoryMeta.label}</span>
                  {values.category === category ? (
                    <Check
                      className="category-option__check"
                      size={15}
                      aria-hidden="true"
                    />
                  ) : null}
                </label>
              )
            })}
          </div>
          {errors.category ? (
            <p className="field-error" id={`${baseId}-category-error`}>
              {errors.category}
            </p>
          ) : null}
        </fieldset>

        <div className="form-field">
          <label htmlFor={noteId}>
            Note <span className="field-hint">(optional)</span>
          </label>
          <div className={`input-with-icon${errors.note ? ' input--error' : ''}`}>
            <StickyNote size={17} aria-hidden="true" />
            <input
              id={noteId}
              name="note"
              type="text"
              maxLength={80}
              placeholder="What was this for?"
              value={values.note}
              onChange={(event) => updateField('note', event.target.value)}
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? `${noteId}-error` : `${noteId}-count`}
            />
          </div>
          <div className="field-footer">
            {errors.note ? (
              <p className="field-error" id={`${noteId}-error`}>
                {errors.note}
              </p>
            ) : (
              <span />
            )}
            <span className="character-count" id={`${noteId}-count`}>
              {values.note.length}/80
            </span>
          </div>
        </div>

        <div className="modal__actions">
          <button type="button" className="button button--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button--primary">
            {initial ? 'Save changes' : 'Add entry'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
