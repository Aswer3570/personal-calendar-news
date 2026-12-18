import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { shiftDay } from '@/common/utils'
import { getDayProgress, getStreak, isHabitActive } from '@/client/entities/habit'

const WEEK_LENGTH = 7
const MONTH_LENGTH = 30

export interface DayShare {
  day: Day
  /** null: в этот день отмечать было нечего. */
  percent: number | null
}

const toPercent = (done: number, total: number) =>
  total === 0 ? null : Math.round((done / total) * 100)

const getDaysUntil = (last: Day, length: number) =>
  Array.from({ length }, (_, index) => shiftDay(last, index + 1 - length))

export function getWeekShares(habits: Habit[], lastDay: Day): DayShare[] {
  return getDaysUntil(lastDay, WEEK_LENGTH).map((day) => {
    const { done, total } = getDayProgress(habits, day)
    return { day, percent: toPercent(done, total) }
  })
}

export function getMonthResult(habits: Habit[], today: Day) {
  const days = getDaysUntil(today, MONTH_LENGTH).map((day) => getDayProgress(habits, day))
  const done = days.reduce((sum, day) => sum + day.done, 0)
  const total = days.reduce((sum, day) => sum + day.total, 0)
  return { done, total, percent: toPercent(done, total) }
}

export function getBestStreak(habits: Habit[], today: Day): { days: number; title: string } | null {
  return habits
    .filter((habit) => isHabitActive(habit, today))
    .map((habit) => ({ days: getStreak(habit, today), title: habit.title }))
    .reduce<{ days: number; title: string } | null>(
      (best, item) => (item.days > (best?.days ?? 0) ? item : best),
      null,
    )
}
