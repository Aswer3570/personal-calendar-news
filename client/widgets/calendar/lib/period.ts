import type { Day } from '@/common/types'
import { shiftDay } from '@/common/utils'

export type PeriodKind = 'week' | 'month'

const WEEK = 7

function getWeekStart(day: Day): Day {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay()
  return shiftDay(day, -((weekday + WEEK - 1) % WEEK))
}

const getDays = (start: Day, count: number) =>
  Array.from({ length: count }, (_, index) => shiftDay(start, index))

/** Целые недели с понедельника, которые покрывают неделю или месяц с этим днём. */
export function getPeriodDays(anchor: Day, kind: PeriodKind): Day[] {
  if (kind === 'week') return getDays(getWeekStart(anchor), WEEK)
  const start = getWeekStart(`${anchor.slice(0, 7)}-01`)
  const days = getDays(start, WEEK * 6)
  const lastWeekStart = days.findLastIndex(
    (day, index) => index % WEEK === 0 && day.slice(0, 7) <= anchor.slice(0, 7),
  )
  return days.slice(0, lastWeekStart + WEEK)
}

export function shiftPeriod(anchor: Day, kind: PeriodKind, direction: -1 | 1): Day {
  if (kind === 'week') return shiftDay(anchor, direction * WEEK)
  const firstDay = `${anchor.slice(0, 7)}-01`
  // 31 день от первого числа всегда попадает в следующий месяц, один день назад в прошлый.
  return `${shiftDay(firstDay, direction === 1 ? 31 : -1).slice(0, 7)}-01`
}
