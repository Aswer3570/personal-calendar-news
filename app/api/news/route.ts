import { NextResponse, type NextRequest } from 'next/server'
import { getNews } from '@/server/services/news'
import { handle, requireUser } from '../_lib/http'

export function GET(request: NextRequest) {
  return handle(async () => {
    requireUser(request)
    return NextResponse.json(await getNews())
  })
}
