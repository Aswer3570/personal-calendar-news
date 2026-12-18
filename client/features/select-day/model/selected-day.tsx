import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Day } from '@/common/types'

interface SelectedDay {
  today: Day
  day: Day
  select: (day: Day) => void
}

const SelectedDayContext = createContext<SelectedDay | null>(null)

export function SelectedDayProvider({ today, children }: { today: Day; children: ReactNode }) {
  // null означает «сегодня»: после полуночи страница сама перейдёт на новый день.
  const [picked, setPicked] = useState<Day | null>(null)
  const value = useMemo(
    () => ({
      today,
      day: picked ?? today,
      select: (day: Day) => setPicked(day === today ? null : day),
    }),
    [picked, today],
  )
  return <SelectedDayContext value={value}>{children}</SelectedDayContext>
}

export function useSelectedDay(): SelectedDay {
  const value = useContext(SelectedDayContext)
  if (!value) throw new Error('useSelectedDay вызван вне SelectedDayProvider')
  return value
}
