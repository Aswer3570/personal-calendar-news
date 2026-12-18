import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getDayProgress } from '@/client/entities/habit'
import { formatDayMonth, isWeekend } from '@/client/shared/lib'
import styles from './DayButton.module.scss'

interface DayButtonProps {
  day: Day
  habits: Habit[]
  isToday: boolean
  isSelected: boolean
  isOutside: boolean
  isTabStop: boolean
  onSelect: () => void
}

export function DayButton({
  day,
  habits,
  isToday,
  isSelected,
  isOutside,
  isTabStop,
  onSelect,
}: DayButtonProps) {
  const { done, total } = getDayProgress(habits, day)
  const className = [
    styles.day,
    isWeekend(day) && styles.weekend,
    isOutside && styles.outside,
    isToday && styles.today,
    isSelected && styles.selected,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={className}
      data-day={day}
      tabIndex={isTabStop ? 0 : -1}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      aria-label={`${formatDayMonth(day)}${done > 0 ? `, выполнено ${done} из ${total}` : ''}`}
      onClick={onSelect}
    >
      {Number(day.slice(8))}
      <span className={styles.progress}>
        {done > 0 && <span style={{ width: `${(done / total) * 100}%` }} />}
      </span>
    </button>
  )
}
