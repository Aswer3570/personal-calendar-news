import { NextResponse, type NextRequest } from 'next/server'
import { clearAccount } from '@/server/services/account'
import { handle, requireUser } from '../../_lib/http'

export function DELETE(request: NextRequest) {
  return handle(() => {
    clearAccount(requireUser(request))
    return new NextResponse(null, { status: 204 })
  })
}
