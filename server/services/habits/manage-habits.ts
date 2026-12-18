import { randomUUID } from 'node:crypto'
import type { Habit, HabitChanges, NewHabit } from '@/common/schemas'
import {
  deleteHabit as removeHabit,
  insertHabit,
  updateHabit as saveHabit,
} from '@/server/repositories/habits'
import { rejectFutureDay, requireHabit } from './require-habit'

export function createHabit(userId: number, input: NewHabit, now = new Date()): Habit {
  rejectFutureDay(input.createdOn, now, 'createdOn')
  const habit: Habit = { ...input, id: randomUUID(), archivedOn: null, marks: [] }
  insertHabit(userId, habit)
  return habit
}

export function updateHabit(
  userId: number,
  id: string,
  changes: HabitChanges,
  now = new Date(),
): Habit {
  if (changes.archivedOn) rejectFutureDay(changes.archivedOn, now, 'archivedOn')
  const habit = { ...requireHabit(userId, id), ...changes }
  saveHabit(userId, habit)
  return habit
}

export function deleteHabit(userId: number, id: string): void {
  removeHabit(userId, id)
}
