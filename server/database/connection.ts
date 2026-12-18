import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import SqliteDatabase, { type Database } from 'better-sqlite3'
import { migrate } from './migrate'

// Next.js собирает маршруты и instrumentation отдельно, поэтому общий экземпляр живёт в globalThis.
const holder = globalThis as typeof globalThis & { appDatabase?: Database }

function openDatabase(): Database {
  const path = process.env.DATABASE_PATH ?? 'data/app.db'
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })

  const db = new SqliteDatabase(path)
  try {
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    db.pragma('busy_timeout = 5000')
    migrate(db, join(process.cwd(), 'server/database/migrations'))
  } catch (error) {
    db.close()
    throw error
  }
  return db
}

export function getDatabase(): Database {
  holder.appDatabase ??= openDatabase()
  return holder.appDatabase
}

export function closeDatabase(): void {
  holder.appDatabase?.close()
  holder.appDatabase = undefined
}
