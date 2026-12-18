import { refreshFeeds } from '@/server/services/news'

// Чуть чаще срока свежести: запрос пользователя не должен застать устаревший кэш.
const REFRESH_INTERVAL_MS = 14 * 60_000

const holder = globalThis as typeof globalThis & { newsTimer?: NodeJS.Timeout }

const refresh = () =>
  void refreshFeeds().catch((error: unknown) => {
    console.error('Фоновое обновление новостей сломалось:', error)
  })

export function startJobs(): void {
  if (holder.newsTimer) return
  holder.newsTimer = setInterval(refresh, REFRESH_INTERVAL_MS)
  holder.newsTimer.unref()
  refresh()
}
