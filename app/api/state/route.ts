import { NextResponse, type NextRequest } from 'next/server'
import { getUserState } from '@/server/services/state'
import { handle, requireUser } from '../_lib/http'

export function GET(request: NextRequest) {
  return handle(() => NextResponse.json(getUserState(requireUser(request))))
}
