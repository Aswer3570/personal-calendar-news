import { useSyncExternalStore } from 'react'
import type { Day } from '@/common/types'
import { toLocalDay } from '@/common/utils'

const CHECK_INTERVAL_MS = 30_000

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, CHECK_INTERVAL_MS)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onChange)
  }
}

/** null при серверной отрисовке: сервер не знает часового пояса пользователя. */
export function useToday(): Day | null {
  return useSyncExternalStore(
    subscribe,
    () => toLocalDay(new Date()),
    () => null,
  )
}
