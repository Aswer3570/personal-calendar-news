import { getDatabase } from '@/server/database'

interface NewSession {
  userId: number
  tokenHash: string
  createdAt: number
  expiresAt: number
}

export function insertSession({ userId, tokenHash, createdAt, expiresAt }: NewSession): void {
  getDatabase()
    .prepare(
      'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    )
    .run(tokenHash, userId, createdAt, expiresAt)
}

export function findSessionUser(tokenHash: string, now: number): number | null {
  const row = getDatabase()
    .prepare<[string, number], { user_id: number }>(
      'SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?',
    )
    .get(tokenHash, now)
  return row?.user_id ?? null
}

export function deleteSession(tokenHash: string): void {
  getDatabase().prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
}

export function deleteExpiredSessions(now: number): void {
  getDatabase().prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)
}
