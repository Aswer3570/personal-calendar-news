import { z } from 'zod'
import { isDay } from '@/common/utils'

export const daySchema = z.string().refine(isDay, 'Такой даты не существует')
