import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import type { ErrorCode, ErrorResponse } from '@/common/schemas'
import { findUser } from '@/server/auth'
import { AppError } from '@/server/errors'
import { readSessionToken } from './session-cookie'

const STATUS: Record<ErrorCode, number> = {
  validation: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  internal: 500,
  unavailable: 502,
}

function errorResponse(error: AppError): NextResponse<ErrorResponse> {
  const { code, message, field } = error
  return NextResponse.json({ error: { code, message, field } }, { status: STATUS[code] })
}

export async function handle(
  action: () => NextResponse | Promise<NextResponse>,
): Promise<NextResponse> {
  try {
    return await action()
  } catch (error) {
    if (error instanceof AppError) return errorResponse(error)
    console.error(error)
    return errorResponse(
      new AppError('internal', 'Что-то сломалось на сервере. Попробуйте ещё раз'),
    )
  }
}

export function requireUser(request: NextRequest): number {
  const token = readSessionToken(request)
  const userId = token ? findUser(token) : null
  if (userId === null) throw new AppError('unauthorized', 'Войдите, чтобы продолжить')
  return userId
}

export function parse<Schema extends z.ZodType>(value: unknown, schema: Schema): z.output<Schema> {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  const issue = result.error.issues[0]
  const field = issue?.path.join('.') || undefined
  throw new AppError('validation', issue?.message ?? 'Неверные данные', field)
}

export async function parseBody<Schema extends z.ZodType>(
  request: NextRequest,
  schema: Schema,
): Promise<z.output<Schema>> {
  return parse(await request.json().catch(() => null), schema)
}
