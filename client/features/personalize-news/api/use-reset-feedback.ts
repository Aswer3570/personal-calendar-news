import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestVoid, userStateQuery } from '@/client/shared/api'

export function useResetFeedback() {
  const queryClient = useQueryClient()
  const { queryKey } = userStateQuery
  return useMutation({
    // Та же очередь, что у отметок: поздняя отметка не должна пережить сброс.
    scope: { id: 'rate-news' },
    mutationFn: () => requestVoid('/api/feedback', { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, (state) => state && { ...state, feedback: [] })
    },
  })
}
