import { z } from 'zod'
import { daySchema } from './day'

export const loginSchema = z.object({ today: daySchema })
export type LoginRequest = z.infer<typeof loginSchema>
