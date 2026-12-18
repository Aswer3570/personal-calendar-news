'use client'

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { ApiError, userStateQuery } from '@/client/shared/api'

const MAX_RETRIES = 2
const RETRYABLE = ['network', 'internal']

function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    // Сессия истекла посреди работы: повторная загрузка получит 401 и откроет вход.
    mutationCache: new MutationCache({
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'unauthorized') {
          void queryClient.invalidateQueries({ queryKey: userStateQuery.queryKey })
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (count, error) =>
          count < MAX_RETRIES && error instanceof ApiError && RETRYABLE.includes(error.code),
      },
    },
  })
  return queryClient
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
