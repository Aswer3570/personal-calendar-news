import { NextResponse } from 'next/server'
import { checkHealth } from '@/server/services/health'
import { handle } from '../_lib/http'

export const dynamic = 'force-dynamic'

export function GET() {
  return handle(() => {
    checkHealth()
    return NextResponse.json({ status: 'ok' })
  })
}
