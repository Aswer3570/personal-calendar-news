import { createHash } from 'node:crypto'
import { XMLParser } from 'fast-xml-parser'
import { z } from 'zod'
import { NEWS_TITLE_MAX_LENGTH } from '@/common/constants'
import { newsItemSchema, type NewsItem } from '@/common/schemas'
import { detectTopics } from './detect-topics'
import { isSensitive } from './is-sensitive'
import { decodeEntities, toMarkup, toPlainText, truncate } from './plain-text'
import type { FeedSource } from './sources'

export const MAX_ITEMS_PER_FEED = 40
const SUMMARY_LENGTH = 220

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  // Сущности раскрываем сами: так чужой DOCTYPE не может раздуть документ.
  processEntities: false,
  isArray: (name) => ['item', 'category', 'enclosure', 'media:content'].includes(name),
})

const textSchema = z
  .union([z.string(), z.object({ '#text': z.string() }).transform((node) => node['#text'])])
  .catch('')
const imagesSchema = z
  .array(z.object({ '@_url': z.string(), '@_type': z.string().default('image/') }))
  .catch([])

const itemSchema = z.object({
  title: textSchema,
  link: textSchema,
  description: textSchema,
  pubDate: textSchema,
  category: z.array(textSchema).catch([]),
  enclosure: imagesSchema,
  'media:content': imagesSchema,
})

const feedSchema = z.object({
  rss: z.object({ channel: z.object({ item: z.array(z.unknown()) }) }),
})

function cleanUrl(raw: string): string | null {
  const url = URL.parse(decodeEntities(raw.trim()))
  if (!url || !['http:', 'https:'].includes(url.protocol)) return null
  for (const name of [...url.searchParams.keys()]) {
    if (name.startsWith('utm_')) url.searchParams.delete(name)
  }
  url.hash = ''
  return url.href
}

function findImage(item: z.infer<typeof itemSchema>): string | null {
  const image = [...item.enclosure, ...item['media:content']].find(({ '@_type': type }) =>
    type.startsWith('image/'),
  )
  // Хабр кладёт картинку внутрь описания.
  const url = image?.['@_url'] ?? /<img[^>]+src=["']([^"']+)/i.exec(toMarkup(item.description))?.[1]
  return url ? cleanUrl(url) : null
}

function toNewsItem(raw: unknown, source: FeedSource, now: Date): NewsItem | null {
  const item = itemSchema.parse(raw)
  const url = cleanUrl(item.link)
  const published = Date.parse(item.pubDate)
  if (!url || Number.isNaN(published)) return null

  const title = truncate(toPlainText(item.title), NEWS_TITLE_MAX_LENGTH - 1)
  const description = toPlainText(item.description)
  const summary = truncate(description, SUMMARY_LENGTH)
  // У 3DNews рубрики начинаются с дефиса.
  const rubrics = item.category.map((rubric) => toPlainText(rubric).replace(/^-\s*/, ''))
  const { topics, confidence, signals } = detectTopics(source, { title, description, rubrics })
  const result = newsItemSchema.safeParse({
    id: createHash('sha256').update(url).digest('hex').slice(0, 16),
    title,
    summary: summary && summary !== title ? summary : null,
    url,
    imageUrl: findImage(item),
    sourceId: source.id,
    sourceName: source.name,
    // Дата из будущего навсегда закрепила бы новость наверху.
    publishedAt: new Date(Math.min(published, now.getTime())).toISOString(),
    topics,
    topicReason: { confidence, signals },
    isSensitive: isSensitive(rubrics, `${title} ${summary}`),
  })
  return result.success ? result.data : null
}

/** Бросает ошибку, если это не RSS или в ленте нет ни одной пригодной записи. */
export function parseFeed(xml: string, source: FeedSource, now: Date): NewsItem[] {
  const { rss } = feedSchema.parse(parser.parse(xml))
  const items = rss.channel.item
    .flatMap((raw) => toNewsItem(raw, source, now) ?? [])
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_ITEMS_PER_FEED)
  if (items.length === 0) throw new Error('В ленте нет пригодных записей')
  return items
}
