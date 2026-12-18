import { NextResponse, type NextRequest } from 'next/server'
import { resetFeedback } from '@/server/services/feedback'
import { handle, requireUser } from '../_lib/http'

export function DELETE(request: NextRequest) {
  return handle(() => {
    resetFeedback(requireUser(request))
    return new NextResponse(null, { status: 204 })
  })
}
