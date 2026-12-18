import { NextResponse, type NextRequest } from 'next/server'
import { profileSchema } from '@/common/schemas'
import { saveProfile } from '@/server/services/profile'
import { handle, parseBody, requireUser } from '../_lib/http'

export function PUT(request: NextRequest) {
  return handle(async () => {
    const userId = requireUser(request)
    const profile = await parseBody(request, profileSchema)
    return NextResponse.json(saveProfile(userId, profile))
  })
}
