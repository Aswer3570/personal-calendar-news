import { z } from 'zod'
import { newsFeedbackSchema } from './feedback'
import { diceRollSchema, tarotDrawSchema } from './fun'
import { habitSchema } from './habit'
import { profileSchema } from './profile'

export const userStateSchema = z.object({
  profile: profileSchema.nullable(),
  habits: z.array(habitSchema),
  tarot: z.array(tarotDrawSchema),
  /** Последние броски каждого дня, от старых к новым. */
  dice: z.array(diceRollSchema),
  /** Отметки новостей, от новых к старым. */
  feedback: z.array(newsFeedbackSchema),
})
export type UserState = z.infer<typeof userStateSchema>
