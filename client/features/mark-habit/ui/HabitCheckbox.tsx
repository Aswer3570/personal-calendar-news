import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getHabitColor } from '@/client/entities/habit'
import { ErrorMessage } from '@/client/shared/ui'
import { useMarkHabit } from '../api/use-mark-habit'
import styles from './HabitCheckbox.module.scss'

interface HabitCheckboxProps {
  habit: Habit
  day: Day
  disabled: boolean
}

export function HabitCheckbox({ habit, day, disabled }: HabitCheckboxProps) {
  const mark = useMarkHabit(habit.id)
  const isDone = habit.marks.includes(day)
  return (
    <>
      <label className={styles.label}>
        <input
          type="checkbox"
          className={styles.checkbox}
          style={{ backgroundColor: isDone ? getHabitColor(habit.color) : undefined }}
          checked={isDone}
          disabled={disabled}
          onChange={(event) => mark.mutate({ day, isDone: event.target.checked })}
        />
        {habit.title}
      </label>
      {mark.isError && <ErrorMessage message={`Отметка не сохранилась. ${mark.error.message}`} />}
    </>
  )
}
