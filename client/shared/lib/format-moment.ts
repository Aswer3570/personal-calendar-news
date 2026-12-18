import type { Day } from '@/common/types'
import { shiftDay, toLocalDay } from '@/common/utils'
import { formatDayMonth } from './format-day'

const time = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' })

export const formatTime = (iso: string) => time.format(new Date(iso))

/** «13:57», «вчера, 13:57» или «16 декабря». */
export function formatMoment(iso: string, today: Day): string {
  const day = toLocalDay(new Date(iso))
  if (day === today) return formatTime(iso)
  if (day === shiftDay(today, -1)) return `вчера, ${formatTime(iso)}`
  return formatDayMonth(day)
}
