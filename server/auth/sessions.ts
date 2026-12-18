import { createHash, randomBytes } from 'node:crypto'
import {
  deleteExpiredSessions,
  deleteSession as removeSession,
  findSessionUser,
  insertSession,
} from '@/server/repositories/sessions'

export const SESSION_LIFETIME_MS = 30 * 24 * 3_600_000

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export function createSession(userId: number, now = Date.now()): string {
  deleteExpiredSessions(now)
  const token = randomBytes(32).toString('base64url')
  insertSession({
    userId,
    tokenHash: hashToken(token),
    createdAt: now,
    expiresAt: now + SESSION_LIFETIME_MS,
  })
  return token
}

export function findUser(token: string, now = Date.now()): number | null {
  return findSessionUser(hashToken(token), now)
}

export function deleteSession(token: string): void {
  removeSession(hashToken(token))
}
