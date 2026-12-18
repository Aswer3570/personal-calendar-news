import { NextResponse, type NextRequest } from 'next/server'
import { findUser } from '@/server/auth'
import { readSessionToken } from '@/app/api/_lib/session-cookie'

// Решаем до отправки страницы: при проверке в браузере успевала мелькнуть главная.
export function proxy(request: NextRequest) {
  const token = readSessionToken(request)
  const isLoggedIn = token !== null && findUser(token) !== null
  const path = isLoggedIn ? '/' : '/login'
  if (request.nextUrl.pathname === path) return NextResponse.next()
  return NextResponse.redirect(new URL(path, request.url))
}

export const config = { matcher: ['/', '/login'] }
