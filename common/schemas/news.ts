import { z } from 'zod'
import { NEWS_TITLE_MAX_LENGTH } from '@/common/constants'
import { topicSchema } from './profile'

const webUrlSchema = z.url({ protocol: /^https?$/ })

/** Признак, по которому выбрана тема. */
const topicSignalSchema = z.object({
  topic: topicSchema,
  kind: z.enum(['rubric', 'word', 'source']),
  /** Название рубрики, найденное слово или издание. */
  text: z.string(),
})
export type TopicSignal = z.infer<typeof topicSignalSchema>

const topicReasonSchema = z.object({
  confidence: z.enum(['high', 'medium', 'low']),
  signals: z.array(topicSignalSchema),
})
export type TopicReason = z.infer<typeof topicReasonSchema>

export const newsItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(NEWS_TITLE_MAX_LENGTH),
  summary: z.string().nullable(),
  url: webUrlSchema,
  imageUrl: webUrlSchema.nullable(),
  sourceId: z.string(),
  sourceName: z.string(),
  publishedAt: z.iso.datetime(),
  /** Пусто, если тему определить не удалось. */
  topics: z.array(topicSchema),
  topicReason: topicReasonSchema,
  /** Преступления и насилие: не показываем тем, кто младше 18. */
  isSensitive: z.boolean(),
})
export type NewsItem = z.infer<typeof newsItemSchema>

export const newsSourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** ok: свежая лента, stale: сохранённая копия, error: показать нечего. */
  status: z.enum(['ok', 'stale', 'error']),
  fetchedAt: z.iso.datetime().nullable(),
})
export type NewsSource = z.infer<typeof newsSourceSchema>

export const newsSchema = z.object({
  items: z.array(newsItemSchema),
  sources: z.array(newsSourceSchema),
})
export type News = z.infer<typeof newsSchema>
