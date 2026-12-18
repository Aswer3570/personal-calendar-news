import { queryOptions } from '@tanstack/react-query'
import { userStateSchema } from '@/common/schemas'
import { requestJson } from './request'

export const userStateQuery = queryOptions({
  queryKey: ['user-state'],
  queryFn: () => requestJson('/api/state', userStateSchema),
})
