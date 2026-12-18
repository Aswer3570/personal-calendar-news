import type { Day } from '@/common/types'

const utcDate = (day: Day) => new Date(`${day}T00:00:00Z`)
const createFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('ru', { ...options, timeZone: 'UTC' })

const dayMonth = createFormat({ day: 'numeric', month: 'long' })
const weekdayDayMonth = createFormat({ weekday: 'long', day: 'numeric', month: 'long' })
const month = createFormat({ month: 'long' })
const weekdayShort = createFormat({ weekday: 'short' })

export const formatDayMonth = (day: Day) => dayMonth.format(utcDate(day))
export const formatWeekdayDayMonth = (day: Day) => weekdayDayMonth.format(utcDate(day))
export const formatMonth = (day: Day) => month.format(utcDate(day))
export const formatWeekdayShort = (day: Day) => weekdayShort.format(utcDate(day))

export function isWeekend(day: Day): boolean {
  return [0, 6].includes(utcDate(day).getUTCDay())
}
