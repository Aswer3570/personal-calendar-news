import { NextResponse, type NextRequest } from 'next/server'
import { deleteSession } from '@/server/auth'
import { handle } from '../../_lib/http'
import { clearSessionCookie, readSessionToken } from '../../_lib/session-cookie'

export function POST(request: NextRequest) {
  return handle(() => {
    const token = readSessionToken(request)
    if (token) deleteSession(token)
    const response = new NextResponse(null, { status: 204 })
    clearSessionCookie(response)
    return response
  })
}
