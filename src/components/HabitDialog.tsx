import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { EMOJIS } from '../lib/emojis'
import type { Habit } from '../lib/types'
import { Icon } from './Icon'

export type DialogState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; habit: Habit }

interface Props {
  state: DialogState
  onClose: () => void
  onSave: (values: { name: string; emoji: string }) => void
  onDelete: (id: string) => void
}

const MAX_NAME = 40

export function HabitDialog({ state, onClose, onSave, onDelete }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Native <dialog>: showModal() gives focus trapping, Esc to close and an inert background.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (state.mode === 'closed') {
      if (dialog.open) dialog.close()
    } else if (!dialog.open) dialog.showModal()
  }, [state])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose() // click on the backdrop
      }}
    >
      {state.mode !== 'closed' && (
        <HabitForm
          // a new key per opening resets the form fields
          key={state.mode === 'edit' ? state.habit.id : 'new'}
          editing={state.mode === 'edit' ? state.habit : null}
          titleId={titleId}
          onClose={onClose}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </dialog>
  )
}

interface FormProps extends Omit<Props, 'state'> {
  editing: Habit | null
  titleId: string
}

function HabitForm({ editing, titleId, onClose, onSave, onDelete }: FormProps) {
  const nameId = useId()
  const errId = useId()
  const [name, setName] = useState(editing?.name ?? '')
  const [emoji, setEmoji] = useState<string>(editing?.emoji ?? EMOJIS[0][0])
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Give your habit a name.')
      return
    }
    onSave({ name: trimmed.slice(0, MAX_NAME), emoji })
  }

  return (
    <form className="card flex flex-col gap-[22px] p-7" onSubmit={submit} noValidate>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="label">{editing ? 'Edit habit' : 'New habit'}</p>
          <h2 id={titleId} className="mt-1.5 text-2xl font-semibold tracking-tight">
            {editing ? 'Tweak your habit' : 'What do you want to repeat?'}
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-icon btn-sm btn-ghost"
          aria-label="Close"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>

      <div>
        <label className="flabel" htmlFor={nameId}>
          Name
        </label>
        <div className={`field ${error ? 'err' : ''}`}>
          <input
            id={nameId}
            type="text"
            value={name}
            maxLength={MAX_NAME}
            placeholder="e.g. Stretch 10 min"
            autoComplete="off"
            autoFocus
            aria-invalid={!!error}
            aria-describedby={error ? errId : undefined}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
          />
        </div>
        {error && (
          <p id={errId} className="ferr">
            {error}
          </p>
        )}
      </div>

      <fieldset className="m-0 border-0 p-0">
        <legend className="flabel">Icon</legend>
        <div className="grid grid-cols-8 gap-2">
          {EMOJIS.map(([e, label]) => (
            <button
              key={e}
              type="button"
              className="emoji-btn"
              aria-label={label}
              aria-pressed={emoji === e}
              onClick={() => setEmoji(e)}
            >
              {e}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {editing &&
          (confirmDelete ? (
            <button
              type="button"
              className="btn btn-danger mr-auto"
              onClick={() => onDelete(editing.id)}
            >
              <Icon name="trash" size="s" />
              Delete habit and history
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost mr-auto"
              onClick={() => setConfirmDelete(true)}
            >
              <Icon name="trash" size="s" />
              Delete
            </button>
          ))}
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {editing ? 'Save' : 'Create habit'}
        </button>
      </div>
    </form>
  )
}
