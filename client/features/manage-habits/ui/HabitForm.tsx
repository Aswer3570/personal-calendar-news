import { useId, useState, type FormEvent } from 'react'
import { HABIT_COLORS, HABIT_TITLE_MAX_LENGTH, type HabitColor } from '@/common/constants'
import { HABIT_COLOR_NAMES, getHabitColor } from '@/client/entities/habit'
import { Button, ErrorMessage, useDialogClose } from '@/client/shared/ui'
import styles from './HabitForm.module.scss'

interface HabitFields {
  title: string
  color: HabitColor
}

interface HabitFormProps {
  initial?: HabitFields
  submitLabel: string
  isPending: boolean
  error: string | null
  onSubmit: (fields: HabitFields) => void
}

export function HabitForm({
  initial = { title: '', color: 'blue' },
  submitLabel,
  isPending,
  error,
  onSubmit,
}: HabitFormProps) {
  const [title, setTitle] = useState(initial.title)
  const [color, setColor] = useState(initial.color)
  const [isTitleMissing, setIsTitleMissing] = useState(false)
  const id = useId()
  const closeDialog = useDialogClose(title.trim() !== initial.title || color !== initial.color)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = title.trim()
    setIsTitleMissing(trimmed === '')
    if (trimmed) onSubmit({ title: trimmed, color })
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`${id}-title`}>Название</label>
        <input
          id={`${id}-title`}
          value={title}
          maxLength={HABIT_TITLE_MAX_LENGTH}
          autoComplete="off"
          aria-invalid={isTitleMissing}
          aria-describedby={isTitleMissing ? `${id}-error` : undefined}
          onChange={(event) => {
            setTitle(event.target.value)
            setIsTitleMissing(false)
          }}
        />
        {isTitleMissing && (
          <p id={`${id}-error`} className={styles.error} role="alert">
            Введите название привычки
          </p>
        )}
      </div>

      <fieldset className={styles.colors}>
        <legend>Цвет</legend>
        {HABIT_COLORS.map((option) => (
          <label key={option} className={styles.color} title={HABIT_COLOR_NAMES[option]}>
            <input
              type="radio"
              name={`${id}-color`}
              aria-label={HABIT_COLOR_NAMES[option]}
              checked={color === option}
              onChange={() => setColor(option)}
            />
            <span style={{ background: getHabitColor(option) }} />
          </label>
        ))}
      </fieldset>

      {error && <ErrorMessage message={error} />}

      <div className={styles.actions}>
        <Button type="submit" disabled={isPending}>
          {submitLabel}
        </Button>
        {closeDialog && (
          <Button variant="secondary" onClick={closeDialog}>
            Отмена
          </Button>
        )}
      </div>
    </form>
  )
}
