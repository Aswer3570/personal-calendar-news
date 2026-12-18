import { z } from 'zod'
import { DICE_SIDES, TAROT_CARD_COUNT } from '@/common/constants'
import { daySchema } from './day'

/** Запрос карты или броска: результат выбирает сервер, клиент передаёт только день. */
export const funRequestSchema = z.object({ day: daySchema })
export type FunRequest = z.infer<typeof funRequestSchema>

export const tarotDrawSchema = z.object({
  day: daySchema,
  cardId: z
    .number()
    .int()
    .min(0)
    .max(TAROT_CARD_COUNT - 1),
  reversed: z.boolean(),
})
export type TarotDraw = z.infer<typeof tarotDrawSchema>

export const diceRollSchema = z.object({
  id: z.number().int(),
  day: daySchema,
  value: z.number().int().min(1).max(DICE_SIDES),
})
export type DiceRoll = z.infer<typeof diceRollSchema>
