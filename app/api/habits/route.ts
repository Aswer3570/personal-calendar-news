import { NextResponse, type NextRequest } from 'next/server'
import { newHabitSchema } from '@/common/schemas'
import { createHabit } from '@/server/services/habits'
import { handle, parseBody, requireUser } from '../_lib/http'

export function POST(request: NextRequest) {
  return handle(async () => {
    const userId = requireUser(request)
    const input = await parseBody(request, newHabitSchema)
    return NextResponse.json(createHabit(userId, input), { status: 201 })
  })
}
