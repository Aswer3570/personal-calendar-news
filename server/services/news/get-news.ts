import type { News, NewsItem, NewsSource } from '@/common/schemas'
import { AppError } from '@/server/errors'
import { findFeeds, type CachedFeed } from '@/server/repositories/feeds'
import { getRefreshState, refreshFeeds } from './refresh-feeds'
import { SOURCES, type FeedSource } from './sources'

const MINUTE_MS = 60_000
export const FRESH_MS = 15 * MINUTE_MS
const RETRY_PAUSE_MS = MINUTE_MS
const MAX_COPY_AGE_MS = 24 * 60 * MINUTE_MS

const readFeeds = () => new Map(findFeeds().map((feed) => [feed.sourceId, feed]))

function needsRefresh({ id }: FeedSource, feed: CachedFeed | undefined, now: number): boolean {
  if (feed && now - feed.fetchedAt < FRESH_MS) return false
  const failedAt = getRefreshState().failedAt.get(id)
  return failedAt === undefined || now - failedAt >= RETRY_PAUSE_MS
}

function getStatus(feed: CachedFeed | undefined, now: number): NewsSource['status'] {
  if (!feed || now - feed.fetchedAt > MAX_COPY_AGE_MS) return 'error'
  return now - feed.fetchedAt < FRESH_MS ? 'ok' : 'stale'
}

function removeDuplicates(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>()
  return items.filter(({ id, title }) => {
    const titleKey = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')
    if (seen.has(id) || seen.has(titleKey)) return false
    seen.add(id).add(titleKey)
    return true
  })
}

export async function getNews(now = Date.now()): Promise<News> {
  const cached = readFeeds()
  const outdated = SOURCES.filter((source) => needsRefresh(source, cached.get(source.id), now))
  if (outdated.length > 0) await refreshFeeds(outdated)

  const feeds = outdated.length > 0 ? readFeeds() : cached
  const sources = SOURCES.map(({ id, name }): NewsSource => {
    const feed = feeds.get(id)
    const status = getStatus(feed, now)
    const fetchedAt = feed && status !== 'error' ? new Date(feed.fetchedAt).toISOString() : null
    return { id, name, status, fetchedAt }
  })
  const available = sources.filter(({ status }) => status !== 'error')
  if (available.length === 0) {
    throw new AppError(
      'unavailable',
      'Ни один источник новостей не отвечает. Проверьте интернет и повторите через минуту',
    )
  }

  const items = available
    .flatMap(({ id }) => feeds.get(id)?.items ?? [])
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return { items: removeDuplicates(items), sources }
}
