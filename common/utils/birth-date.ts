import { MAX_AGE } from '@/common/constants'
import type { Day } from '@/common/types'
import { isDay } from './day'

export type BirthDateProblem = 'invalid' | 'future' | 'too_old'

export function calculateAge(birthDate: Day, today: Day): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4))
  // Сравнение строк «ММ-ДД» само даёт нужное правило: 29 февраля наступает 1 марта.
  const hadBirthday = today.slice(5) >= birthDate.slice(5)
  return hadBirthday ? years : years - 1
}

export function findBirthDateProblem(value: string, today: Day): BirthDateProblem | null {
  if (!isDay(value)) return 'invalid'
  if (value > today) return 'future'
  if (calculateAge(value, today) > MAX_AGE) return 'too_old'
  return null
}
