import type { Day } from '@/common/types'

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const HOUR_MS = 3_600_000
const EARLIEST_TIMEZONE_HOURS = 14

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export function isDay(value: string): value is Day {
  const match = DAY_PATTERN.exec(value)
  if (!match) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Date молча превращает 30 февраля в 2 марта, поэтому сверяем число обратно.
  return !Number.isNaN(date.getTime()) && date.getUTCDate() === Number(match[3])
}

export function toLocalDay(date: Date): Day {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function shiftDay(day: Day, amount: number): Day {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

/** Самый поздний день, который сейчас уже наступил хотя бы где-то на Земле. */
export function latestDayOnEarth(now: Date): Day {
  return new Date(now.getTime() + EARLIEST_TIMEZONE_HOURS * HOUR_MS).toISOString().slice(0, 10)
}
