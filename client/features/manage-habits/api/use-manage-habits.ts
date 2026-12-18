import { useMutation, useQueryClient } from '@tanstack/react-query'
import { habitSchema, type Habit, type HabitChanges, type NewHabit } from '@/common/schemas'
import { requestJson, requestVoid, userStateQuery } from '@/client/shared/api'

function useUpdateHabits() {
  const queryClient = useQueryClient()
  return async (update: (habits: Habit[]) => Habit[]) => {
    // Иначе уже идущая загрузка вернёт список без этого изменения.
    await queryClient.cancelQueries({ queryKey: userStateQuery.queryKey })
    queryClient.setQueryData(
      userStateQuery.queryKey,
      (state) => state && { ...state, habits: update(state.habits) },
    )
  }
}

export function useCreateHabit() {
  const updateHabits = useUpdateHabits()
  return useMutation({
    mutationFn: (habit: NewHabit) =>
      requestJson('/api/habits', habitSchema, { method: 'POST', body: habit }),
    onSuccess: (created) => updateHabits((habits) => [...habits, created]),
  })
}

export function useChangeHabit(id: string) {
  const updateHabits = useUpdateHabits()
  return useMutation({
    mutationFn: (changes: HabitChanges) =>
      requestJson(`/api/habits/${id}`, habitSchema, { method: 'PATCH', body: changes }),
    onSuccess: (saved) =>
      updateHabits((habits) =>
        habits.map((habit) => (habit.id === id ? { ...saved, marks: habit.marks } : habit)),
      ),
  })
}

export function useDeleteHabit(id: string) {
  const updateHabits = useUpdateHabits()
  return useMutation({
    mutationFn: () => requestVoid(`/api/habits/${id}`, { method: 'DELETE' }),
    onSuccess: () => updateHabits((habits) => habits.filter((habit) => habit.id !== id)),
  })
}
