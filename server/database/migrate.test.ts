import SqliteDatabase from 'better-sqlite3'
import { expect, it } from 'vitest'
import { migrate } from './migrate'

const DIRECTORY = 'server/database/migrations'

it('применяется к пустой базе, повторный запуск сохраняет данные', () => {
  const db = new SqliteDatabase(':memory:')
  migrate(db, DIRECTORY)
  db.prepare("INSERT INTO users (login, created_at) VALUES ('demo', 0)").run()
  migrate(db, DIRECTORY)
  expect(db.prepare('SELECT count(*) AS total FROM users').get()).toEqual({ total: 1 })
  expect(db.pragma('user_version', { simple: true })).toBe(1)
})
