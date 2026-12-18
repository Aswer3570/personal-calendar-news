import { NextResponse, type NextRequest } from 'next/server'
import { articleIdSchema, feedbackRequestSchema } from '@/common/schemas'
import { removeFeedback, saveFeedback } from '@/server/services/feedback'
import { handle, parse, parseBody, requireUser } from '../../_lib/http'

type Context = RouteContext<'/api/feedback/[articleId]'>

export function PUT(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const userId = requireUser(request)
    const articleId = parse((await params).articleId, articleIdSchema)
    saveFeedback(userId, articleId, await parseBody(request, feedbackRequestSchema))
    return new NextResponse(null, { status: 204 })
  })
}

export function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const userId = requireUser(request)
    removeFeedback(userId, parse((await params).articleId, articleIdSchema))
    return new NextResponse(null, { status: 204 })
  })
}
