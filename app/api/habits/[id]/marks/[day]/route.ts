import { NextResponse, type NextRequest } from 'next/server'
import { daySchema } from '@/common/schemas'
import { markHabit, unmarkHabit } from '@/server/services/habits'
import { handle, parse, requireUser } from '../../../../_lib/http'

type Context = RouteContext<'/api/habits/[id]/marks/[day]'>

export function PUT(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const userId = requireUser(request)
    const { id, day } = await params
    markHabit(userId, id, parse(day, daySchema))
    return new NextResponse(null, { status: 204 })
  })
}

export function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const userId = requireUser(request)
    const { id, day } = await params
    unmarkHabit(userId, id, parse(day, daySchema))
    return new NextResponse(null, { status: 204 })
  })
}
