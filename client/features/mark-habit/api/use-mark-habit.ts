import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UserState } from '@/common/schemas'
import type { Day } from '@/common/types'
import { requestVoid, userStateQuery } from '@/client/shared/api'

interface Mark {
  day: Day
  isDone: boolean
}

function applyMark(state: UserState | undefined, habitId: string, { day, isDone }: Mark) {
  return (
    state && {
      ...state,
      habits: state.habits.map((habit) => {
        if (habit.id !== habitId) return habit
        const others = habit.marks.filter((marked) => marked !== day)
        return { ...habit, marks: isDone ? [...others, day].sort() : others }
      }),
    }
  )
}

export function useMarkHabit(habitId: string) {
  const queryClient = useQueryClient()
  const { queryKey } = userStateQuery
  const apply = (mark: Mark) =>
    queryClient.setQueryData(queryKey, (state) => applyMark(state, habitId, mark))

  return useMutation({
    // Быстрые нажатия уходят по очереди, иначе последний ответ может оказаться не последним.
    scope: { id: `mark-habit-${habitId}` },
    mutationFn: ({ day, isDone }: Mark) =>
      requestVoid(`/api/habits/${habitId}/marks/${day}`, { method: isDone ? 'PUT' : 'DELETE' }),
    onMutate: async (mark) => {
      await queryClient.cancelQueries({ queryKey })
      apply(mark)
    },
    onError: (_, { day, isDone }) => {
      apply({ day, isDone: !isDone })
    },
  })
}
