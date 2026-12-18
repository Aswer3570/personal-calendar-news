import type { CSSProperties } from 'react'
import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { plural } from '@/client/shared/lib'
import { getHabitColor } from '../lib/habit-colors'
import { HISTORY_LENGTH, getHistory, getStreak } from '../lib/habit-days'
import styles from './HabitHistory.module.scss'

interface HabitHistoryProps {
  habit: Habit
  today: Day
  selectedDay: Day
}

function getStreakText(streak: number, done: number): string {
  if (done === 0) return `За ${HISTORY_LENGTH} дней отметок пока нет`
  const total = `${done} из ${HISTORY_LENGTH} дней`
  if (streak === 0) return `Серия прервана, ${total}`
  return `${streak} ${plural(streak, 'день', 'дня', 'дней')} подряд, ${total}`
}

export function HabitHistory({ habit, today, selectedDay }: HabitHistoryProps) {
  const history = getHistory(habit, today)
  const done = history.filter(({ status }) => status === 'done').length
  const streak = getStreak(habit, today)
  return (
    <div className={styles.history}>
      <div
        className={styles.days}
        style={{ '--habit-color': getHabitColor(habit.color) } as CSSProperties}
        role="img"
        aria-label={`Последние ${history.length} дней: выполнено ${done}`}
      >
        {history.map(({ day, status }) => (
          <span
            key={day}
            className={`${styles.day} ${styles[status]} ${day === selectedDay ? styles.selected : ''}`}
          />
        ))}
      </div>
      <p className={styles.caption}>{getStreakText(streak, done)}</p>
    </div>
  )
}
