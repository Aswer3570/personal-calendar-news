import { z } from 'zod'
import { newsItemSchema, type NewsItem } from '@/common/schemas'
import { getDatabase } from '@/server/database'

export interface CachedFeed {
  sourceId: string
  fetchedAt: number
  items: NewsItem[]
}

const itemsSchema = z.array(newsItemSchema)

export function findFeeds(): CachedFeed[] {
  return getDatabase()
    .prepare<[], { source_id: string; fetched_at: number; items_json: string }>(
      'SELECT source_id, fetched_at, items_json FROM feed_cache',
    )
    .all()
    .flatMap((row) => {
      // Копия от прошлой версии приложения может не подойти, тогда лента загрузится заново.
      const items = itemsSchema.safeParse(JSON.parse(row.items_json))
      return items.success
        ? [{ sourceId: row.source_id, fetchedAt: row.fetched_at, items: items.data }]
        : []
    })
}

export function saveFeed({ sourceId, fetchedAt, items }: CachedFeed): void {
  getDatabase()
    .prepare(
      `INSERT INTO feed_cache (source_id, fetched_at, items_json) VALUES (?, ?, ?)
       ON CONFLICT (source_id) DO UPDATE SET
         fetched_at = excluded.fetched_at, items_json = excluded.items_json`,
    )
    .run(sourceId, fetchedAt, JSON.stringify(items))
}
