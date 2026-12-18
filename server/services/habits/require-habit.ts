import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { latestDayOnEarth } from '@/common/utils'
import { AppError } from '@/server/errors'
import { findHabit } from '@/server/repositories/habits'

export function requireHabit(userId: number, id: string): Habit {
  const habit = findHabit(userId, id)
  if (!habit) throw new AppError('not_found', 'Этой привычки больше нет. Обновите страницу')
  return habit
}

export function rejectFutureDay(day: Day, now: Date, field: string): void {
  if (day > latestDayOnEarth(now)) {
    throw new AppError('validation', 'Этот день ещё не наступил', field)
  }
}
