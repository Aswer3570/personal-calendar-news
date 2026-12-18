import { useMutation, useQueryClient } from '@tanstack/react-query'
import { diceRollSchema, type FunRequest } from '@/common/schemas'
import { requestJson, userStateQuery } from '@/client/shared/api'

export function useRollDice() {
  const queryClient = useQueryClient()
  const { queryKey } = userStateQuery
  return useMutation({
    mutationFn: (body: FunRequest) =>
      requestJson('/api/dice', diceRollSchema, { method: 'POST', body }),
    onSuccess: async (roll) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(
        queryKey,
        (state) => state && { ...state, dice: [...state.dice, roll] },
      )
    },
  })
}
