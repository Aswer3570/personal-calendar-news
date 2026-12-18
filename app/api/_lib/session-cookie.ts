import type { NextRequest, NextResponse } from 'next/server'
import { SESSION_LIFETIME_MS } from '@/server/auth'

const COOKIE_NAME = 'session'

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
})

export function readSessionToken(request: NextRequest): string | null {
  return request.cookies.get(COOKIE_NAME)?.value ?? null
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: SESSION_LIFETIME_MS / 1000,
  })
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(COOKIE_NAME, '', { ...cookieOptions(), maxAge: 0 })
}
