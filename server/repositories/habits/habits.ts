import type { HabitColor } from '@/common/constants'
import type { Habit } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getDatabase } from '@/server/database'

type HabitFields = Omit<Habit, 'marks'>

interface HabitRow {
  id: string
  title: string
  color: HabitColor
  created_on: Day
  archived_on: Day | null
}

const toHabit = (row: HabitRow, marks: Day[]): Habit => ({
  id: row.id,
  title: row.title,
  color: row.color,
  createdOn: row.created_on,
  archivedOn: row.archived_on,
  marks,
})

export function findHabits(userId: number): Habit[] {
  const db = getDatabase()
  const marks = new Map<string, Day[]>()
  const markRows = db
    .prepare<[number], { habit_id: string; day: Day }>(
      `SELECT habit_id, day FROM habit_marks
       JOIN habits ON habits.id = habit_marks.habit_id
       WHERE habits.user_id = ? ORDER BY day`,
    )
    .all(userId)
  for (const { habit_id, day } of markRows) {
    const days = marks.get(habit_id)
    if (days) days.push(day)
    else marks.set(habit_id, [day])
  }
  return db
    .prepare<[number], HabitRow>(
      `SELECT id, title, color, created_on, archived_on FROM habits
       WHERE user_id = ? ORDER BY rowid`,
    )
    .all(userId)
    .map((row) => toHabit(row, marks.get(row.id) ?? []))
}

export function findHabit(userId: number, id: string): Habit | null {
  const db = getDatabase()
  const row = db
    .prepare<[string, number], HabitRow>(
      `SELECT id, title, color, created_on, archived_on FROM habits
       WHERE id = ? AND user_id = ?`,
    )
    .get(id, userId)
  if (!row) return null
  const marks = db
    .prepare<[string], { day: Day }>('SELECT day FROM habit_marks WHERE habit_id = ? ORDER BY day')
    .all(id)
  return toHabit(
    row,
    marks.map(({ day }) => day),
  )
}

export function insertHabit(userId: number, habit: HabitFields): void {
  getDatabase()
    .prepare(
      `INSERT INTO habits (id, user_id, title, color, created_on, archived_on)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(habit.id, userId, habit.title, habit.color, habit.createdOn, habit.archivedOn)
}

export function updateHabit(userId: number, habit: HabitFields): void {
  getDatabase()
    .prepare('UPDATE habits SET title = ?, color = ?, archived_on = ? WHERE id = ? AND user_id = ?')
    .run(habit.title, habit.color, habit.archivedOn, habit.id, userId)
}

export function deleteHabit(userId: number, id: string): void {
  getDatabase().prepare('DELETE FROM habits WHERE id = ? AND user_id = ?').run(id, userId)
}

export function insertMark(userId: number, habitId: string, day: Day): void {
  getDatabase()
    .prepare(
      `INSERT INTO habit_marks (habit_id, day)
       SELECT id, ? FROM habits WHERE id = ? AND user_id = ?
       ON CONFLICT DO NOTHING`,
    )
    .run(day, habitId, userId)
}

export function deleteMark(userId: number, habitId: string, day: Day): void {
  getDatabase()
    .prepare(
      `DELETE FROM habit_marks WHERE day = ?
       AND habit_id IN (SELECT id FROM habits WHERE id = ? AND user_id = ?)`,
    )
    .run(day, habitId, userId)
}
