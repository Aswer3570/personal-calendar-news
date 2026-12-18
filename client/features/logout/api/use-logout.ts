import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestVoid } from '@/client/shared/api'

export function useLogout(onSuccess: () => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => requestVoid('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      onSuccess()
      queryClient.clear()
    },
  })
}
