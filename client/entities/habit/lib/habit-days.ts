import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { shiftDay } from '@/common/utils'

export const HISTORY_LENGTH = 30

export interface HistoryDay {
  day: Day
  status: 'done' | 'missed' | 'before_start'
}

export function isHabitActive(habit: Habit, day: Day): boolean {
  return habit.archivedOn === null || day < habit.archivedOn
}

/** Прошлые дни можно отметить и до создания, тогда учёт начинается с первой отметки. */
function getStart({ createdOn, marks }: Habit): Day {
  return marks.reduce((start, day) => (day < start ? day : start), createdOn)
}

export function getStreak(habit: Habit, today: Day): number {
  const marks = new Set(habit.marks)
  // Сегодняшний день ещё не закончился, поэтому без отметки он серию не обрывает.
  let day = marks.has(today) ? today : shiftDay(today, -1)
  let streak = 0
  while (marks.has(day)) {
    streak += 1
    day = shiftDay(day, -1)
  }
  return streak
}

export function getHistory(habit: Habit, today: Day): HistoryDay[] {
  const marks = new Set(habit.marks)
  const start = getStart(habit)
  return Array.from({ length: HISTORY_LENGTH }, (_, index) => {
    const day = shiftDay(today, index + 1 - HISTORY_LENGTH)
    if (marks.has(day)) return { day, status: 'done' }
    return { day, status: day < start ? 'before_start' : 'missed' }
  })
}

export function getDayProgress(habits: Habit[], day: Day): { done: number; total: number } {
  const counted = habits.filter((habit) => isHabitActive(habit, day) && getStart(habit) <= day)
  return {
    done: counted.filter(({ marks }) => marks.includes(day)).length,
    total: counted.length,
  }
}
