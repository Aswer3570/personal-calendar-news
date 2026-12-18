import { NextResponse, type NextRequest } from 'next/server'
import { loginSchema } from '@/common/schemas'
import { createSession } from '@/server/auth'
import { ensureDemoAccount } from '@/server/services/account'
import { handle, parseBody } from '../../_lib/http'
import { setSessionCookie } from '../../_lib/session-cookie'

export function POST(request: NextRequest) {
  return handle(async () => {
    const { today } = await parseBody(request, loginSchema)
    const token = createSession(ensureDemoAccount(today))
    const response = new NextResponse(null, { status: 204 })
    setSessionCookie(response, token)
    return response
  })
}
