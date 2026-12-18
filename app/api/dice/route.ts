import { NextResponse, type NextRequest } from 'next/server'
import { funRequestSchema } from '@/common/schemas'
import { rollDice } from '@/server/services/dice'
import { handle, parseBody, requireUser } from '../_lib/http'

export function POST(request: NextRequest) {
  return handle(async () => {
    const userId = requireUser(request)
    const { day } = await parseBody(request, funRequestSchema)
    return NextResponse.json(rollDice(userId, day), { status: 201 })
  })
}
