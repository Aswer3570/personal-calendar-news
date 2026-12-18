import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Database } from 'better-sqlite3'

const MIGRATION_NAME = /^(\d+)_.+\.sql$/

export function migrate(db: Database, directory: string): void {
  const migrations = readdirSync(directory)
    .flatMap((file) => {
      const version = MIGRATION_NAME.exec(file)?.[1]
      return version ? [{ file, version: Number(version) }] : []
    })
    .sort((a, b) => a.version - b.version)

  const apply = db.transaction(() => {
    const current = Number(db.pragma('user_version', { simple: true }))
    for (const { file, version } of migrations) {
      if (version <= current) continue
      db.exec(readFileSync(join(directory, file), 'utf8'))
      db.pragma(`user_version = ${version}`)
    }
  })
  // immediate: два одновременно стартующих процесса не применят миграцию дважды.
  apply.immediate()
}
