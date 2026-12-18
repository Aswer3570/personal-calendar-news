import type { HabitColor } from '@/common/constants'
import type { Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getDatabase } from '@/server/database'

export interface NewAccount {
  login: string
  createdAt: number
  profile: Profile
  habits: { id: string; title: string; color: HabitColor; createdOn: Day; marks: Day[] }[]
}

export function findAccount(login: string): number | null {
  const row = getDatabase()
    .prepare<[string], { id: number }>('SELECT id FROM users WHERE login = ?')
    .get(login)
  return row?.id ?? null
}

export function createAccount(account: NewAccount): number {
  const db = getDatabase()
  return db.transaction(() => {
    const userId = Number(
      db
        .prepare('INSERT INTO users (login, created_at) VALUES (?, ?)')
        .run(account.login, account.createdAt).lastInsertRowid,
    )

    const { profile } = account
    db.prepare('INSERT INTO profiles (user_id, name, birth_date, use_age) VALUES (?, ?, ?, ?)').run(
      userId,
      profile.name,
      profile.birthDate,
      profile.useAge ? 1 : 0,
    )
    const addInterest = db.prepare('INSERT INTO user_interests (user_id, topic_id) VALUES (?, ?)')
    for (const topic of profile.interests) addInterest.run(userId, topic)

    const addHabit = db.prepare(
      'INSERT INTO habits (id, user_id, title, color, created_on) VALUES (?, ?, ?, ?, ?)',
    )
    const addMark = db.prepare('INSERT INTO habit_marks (habit_id, day) VALUES (?, ?)')
    for (const habit of account.habits) {
      addHabit.run(habit.id, userId, habit.title, habit.color, habit.createdOn)
      for (const day of habit.marks) addMark.run(habit.id, day)
    }
    return userId
  })()
}

export function clearAccountData(userId: number): void {
  const db = getDatabase()
  db.transaction(() => {
    for (const table of [
      'profiles',
      'user_interests',
      'habits',
      'tarot_draws',
      'dice_rolls',
      'news_feedback',
    ]) {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId)
    }
  })()
}
