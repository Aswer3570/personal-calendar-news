import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestVoid, userStateQuery } from '@/client/shared/api'

export function useClearAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => requestVoid('/api/account/data', { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userStateQuery.queryKey }),
  })
}
