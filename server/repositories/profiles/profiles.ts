import { TOPICS, type Topic } from '@/common/constants'
import type { Profile } from '@/common/schemas'
import { getDatabase } from '@/server/database'

interface ProfileRow {
  name: string | null
  birth_date: string
  use_age: number
}

export function findProfile(userId: number): Profile | null {
  const db = getDatabase()
  const row = db
    .prepare<[number], ProfileRow>(
      'SELECT name, birth_date, use_age FROM profiles WHERE user_id = ?',
    )
    .get(userId)
  if (!row) return null

  const saved = new Set(
    db
      .prepare<[number], { topic_id: Topic }>(
        'SELECT topic_id FROM user_interests WHERE user_id = ?',
      )
      .all(userId)
      .map(({ topic_id }) => topic_id),
  )
  return {
    name: row.name,
    birthDate: row.birth_date,
    interests: TOPICS.filter((topic) => saved.has(topic)),
    useAge: row.use_age === 1,
  }
}

export function upsertProfile(userId: number, profile: Profile): void {
  const db = getDatabase()
  db.transaction(() => {
    db.prepare(
      `INSERT INTO profiles (user_id, name, birth_date, use_age) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         name = excluded.name, birth_date = excluded.birth_date, use_age = excluded.use_age`,
    ).run(userId, profile.name, profile.birthDate, profile.useAge ? 1 : 0)

    db.prepare('DELETE FROM user_interests WHERE user_id = ?').run(userId)
    const insert = db.prepare('INSERT INTO user_interests (user_id, topic_id) VALUES (?, ?)')
    for (const topic of profile.interests) insert.run(userId, topic)
  })()
}
