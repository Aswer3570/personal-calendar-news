import { saveFeed } from '@/server/repositories/feeds'
import { fetchFeed } from './fetch-feed'
import { SOURCES, type FeedSource } from './sources'

interface RefreshState {
  running: Map<string, Promise<void>>
  failedAt: Map<string, number>
}

// Маршрут и фоновая задача собираются Next.js отдельно, общее состояние живёт в globalThis.
const holder = globalThis as typeof globalThis & { newsRefresh?: RefreshState }

export function getRefreshState(): RefreshState {
  holder.newsRefresh ??= { running: new Map(), failedAt: new Map() }
  return holder.newsRefresh
}

async function refreshSource(source: FeedSource): Promise<void> {
  const { failedAt } = getRefreshState()
  const now = new Date()
  try {
    const items = await fetchFeed(source, now)
    saveFeed({ sourceId: source.id, fetchedAt: now.getTime(), items })
    failedAt.delete(source.id)
  } catch (error) {
    failedAt.set(source.id, now.getTime())
    console.warn(`Лента «${source.name}» не загрузилась:`, error)
  }
}

/** Сбой ленты не бросает ошибку. Одновременные вызовы ждут одну и ту же загрузку. */
export async function refreshFeeds(sources: readonly FeedSource[] = SOURCES): Promise<void> {
  const { running } = getRefreshState()
  await Promise.all(
    sources.map((source) => {
      const current =
        running.get(source.id) ?? refreshSource(source).finally(() => running.delete(source.id))
      running.set(source.id, current)
      return current
    }),
  )
}
