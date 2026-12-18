import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import { POST as login } from '@/app/api/auth/login/route'
import { createSession } from '@/server/auth'
import { closeDatabase, getDatabase } from '@/server/database'

export const TODAY = '2026-12-18'

export function setupDatabase(): void {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(`${TODAY}T09:00:00Z`), toFake: ['Date'] })
  })
  afterEach(() => {
    closeDatabase()
    vi.unstubAllEnvs()
    vi.useRealTimers()
  })
}

/** Второй пользователь создаётся в базе напрямую: через вход доступен только демо-аккаунт. */
export function addOtherUser(): string {
  const { lastInsertRowid } = getDatabase()
    .prepare("INSERT INTO users (login, created_at) VALUES ('other', 0)")
    .run()
  return createSession(Number(lastInsertRowid))
}

export function request(method = 'GET', options: { token?: string; body?: unknown } = {}) {
  return new NextRequest('http://localhost/api', {
    method,
    headers: options.token ? { cookie: `session=${options.token}` } : {},
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
}

export async function signIn(): Promise<string> {
  const response = await login(request('POST', { body: { today: TODAY } }))
  expect(response.status).toBe(204)
  return response.cookies.get('session')?.value ?? ''
}
