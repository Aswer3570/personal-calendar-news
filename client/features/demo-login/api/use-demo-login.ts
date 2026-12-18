import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LoginRequest } from '@/common/schemas'
import { toLocalDay } from '@/common/utils'
import { requestVoid } from '@/client/shared/api'

export function useDemoLogin(onSuccess: () => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => {
      const body: LoginRequest = { today: toLocalDay(new Date()) }
      return requestVoid('/api/auth/login', { method: 'POST', body })
    },
    onSuccess: () => {
      queryClient.clear()
      onSuccess()
    },
  })
}
