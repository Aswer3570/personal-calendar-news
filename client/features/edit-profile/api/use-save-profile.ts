import { useMutation, useQueryClient } from '@tanstack/react-query'
import { profileSchema, type Profile } from '@/common/schemas'
import { requestJson, userStateQuery } from '@/client/shared/api'

export function useSaveProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (profile: Profile) =>
      requestJson('/api/profile', profileSchema, { method: 'PUT', body: profile }),
    onSuccess: (profile) =>
      queryClient.setQueryData(userStateQuery.queryKey, (state) => state && { ...state, profile }),
  })
}
