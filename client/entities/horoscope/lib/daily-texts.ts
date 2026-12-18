import type { Day } from '@/common/types'
import { AFFIRMATIONS } from '../config/affirmations'
import { ACTION_PHRASES, EVENING_PHRASES, MOOD_PHRASES } from '../config/phrases'

const DAY_MS = 86_400_000

const getDayNumber = (day: Day) => Date.parse(`${day}T00:00:00Z`) / DAY_MS

function pick<Text extends string>(texts: readonly Text[], index: number): Text {
  // Для дат до 1970 года остаток отрицательный.
  const position = ((index % texts.length) + texts.length) % texts.length
  return texts[position] as Text
}

export function getAffirmation(day: Day): string {
  return pick(AFFIRMATIONS, getDayNumber(day) * 7)
}

/** signIndex: порядковый номер знака. В один день у всех знаков разные тексты. */
export function getHoroscope(day: Day, signIndex: number): string {
  const number = getDayNumber(day)
  return [
    pick(MOOD_PHRASES, number * 5 + signIndex),
    pick(ACTION_PHRASES, number * 3 + signIndex),
    pick(EVENING_PHRASES, number * 4 + signIndex),
  ].join(' ')
}
