import { z } from 'zod'
import { NEWS_TITLE_MAX_LENGTH, TOPICS } from '@/common/constants'
import { topicSchema } from './profile'

export const articleIdSchema = z.string().regex(/^[\da-f]{16}$/, 'Неверный номер новости')

const feedbackFields = z.object({
  sourceId: z.string().min(1).max(40),
  title: z.string().min(1).max(NEWS_TITLE_MAX_LENGTH),
  topics: z
    .array(topicSchema)
    .max(TOPICS.length)
    .refine((topics) => new Set(topics).size === topics.length, 'Темы не должны повторяться'),
  verdict: z.enum(['up', 'down', 'none']),
  opened: z.boolean(),
})

export const feedbackRequestSchema = feedbackFields.refine(
  ({ verdict, opened }) => verdict !== 'none' || opened,
  'Пустая отметка не сохраняется',
)
export type FeedbackRequest = z.infer<typeof feedbackRequestSchema>

export const newsFeedbackSchema = feedbackFields.extend({ articleId: articleIdSchema })
export type NewsFeedback = z.infer<typeof newsFeedbackSchema>
