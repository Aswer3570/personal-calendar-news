import { z } from 'zod'
import { NAME_MAX_LENGTH, TOPICS } from '@/common/constants'
import { daySchema } from './day'

export const topicSchema = z.enum(TOPICS)

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(NAME_MAX_LENGTH, `Имя не длиннее ${NAME_MAX_LENGTH} символов`)
    .nullable(),
  birthDate: daySchema,
  interests: z
    .array(topicSchema)
    .max(TOPICS.length)
    .refine((topics) => new Set(topics).size === topics.length, 'Темы не должны повторяться'),
  useAge: z.boolean(),
})
export type Profile = z.infer<typeof profileSchema>
