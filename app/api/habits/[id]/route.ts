import { NextResponse, type NextRequest } from 'next/server'
import { habitChangesSchema } from '@/common/schemas'
import { deleteHabit, updateHabit } from '@/server/services/habits'
import { handle, parseBody, requireUser } from '../../_lib/http'

type Context = RouteContext<'/api/habits/[id]'>

export function PATCH(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const userId = requireUser(request)
    const changes = await parseBody(request, habitChangesSchema)
    return NextResponse.json(updateHabit(userId, (await params).id, changes))
  })
}

export function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    deleteHabit(requireUser(request), (await params).id)
    return new NextResponse(null, { status: 204 })
  })
}
