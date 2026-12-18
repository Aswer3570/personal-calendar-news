import type { z } from 'zod'
import { errorResponseSchema, type ErrorCode } from '@/common/schemas'

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode | 'network',
    message: string,
    readonly field?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

async function send(path: string, { method = 'GET', body }: RequestOptions): Promise<Response> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError('network', 'Нет связи с сервером. Проверьте, что приложение запущено')
  })
  if (response.ok) return response

  const parsed = errorResponseSchema.safeParse(await response.json().catch(() => null))
  if (!parsed.success) throw new ApiError('internal', 'Сервер ответил ошибкой. Попробуйте ещё раз')
  const { code, message, field } = parsed.data.error
  throw new ApiError(code, message, field)
}

export async function requestJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  options: RequestOptions = {},
): Promise<z.output<Schema>> {
  const response = await send(path, options)
  const parsed = schema.safeParse(await response.json().catch(() => null))
  if (!parsed.success) throw new ApiError('internal', 'Сервер прислал непонятный ответ')
  return parsed.data
}

export async function requestVoid(path: string, options: RequestOptions): Promise<void> {
  await send(path, options)
}
