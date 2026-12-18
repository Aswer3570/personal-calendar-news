import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tarotDrawSchema, type FunRequest } from '@/common/schemas'
import { requestJson, userStateQuery } from '@/client/shared/api'

export function useDrawTarot() {
  const queryClient = useQueryClient()
  const { queryKey } = userStateQuery
  return useMutation({
    mutationFn: (body: FunRequest) =>
      requestJson('/api/tarot', tarotDrawSchema, { method: 'POST', body }),
    onSuccess: async (draw) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(
        queryKey,
        (state) =>
          state && {
            ...state,
            tarot: [...state.tarot.filter(({ day }) => day !== draw.day), draw],
          },
      )
    },
  })
}
