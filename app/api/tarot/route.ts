import { NextResponse, type NextRequest } from 'next/server'
import { funRequestSchema } from '@/common/schemas'
import { drawCard } from '@/server/services/tarot'
import { handle, parseBody, requireUser } from '../_lib/http'

export function POST(request: NextRequest) {
  return handle(async () => {
    const userId = requireUser(request)
    const { day } = await parseBody(request, funRequestSchema)
    return NextResponse.json(drawCard(userId, day))
  })
}
