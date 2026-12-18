import { queryOptions } from '@tanstack/react-query'
import { newsSchema } from '@/common/schemas'
import { requestJson } from './request'

const REFRESH_INTERVAL_MS = 10 * 60_000

export const newsQuery = queryOptions({
  queryKey: ['news'],
  queryFn: () => requestJson('/api/news', newsSchema),
  staleTime: REFRESH_INTERVAL_MS,
  refetchInterval: REFRESH_INTERVAL_MS,
})
