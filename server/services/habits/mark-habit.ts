import type { Day } from '@/common/types'
import { AppError } from '@/server/errors'
import { deleteMark, insertMark } from '@/server/repositories/habits'
import { rejectFutureDay, requireHabit } from './require-habit'

export function markHabit(userId: number, id: string, day: Day, now = new Date()): void {
  const { archivedOn } = requireHabit(userId, id)
  rejectFutureDay(day, now, 'day')
  if (archivedOn && day >= archivedOn) {
    throw new AppError('validation', 'В этот день привычка уже в архиве', 'day')
  }
  insertMark(userId, id, day)
}

export function unmarkHabit(userId: number, id: string, day: Day): void {
  requireHabit(userId, id)
  deleteMark(userId, id, day)
}
