import type { Day } from '@/common/types'

// Первый день знака; до 20 января продолжается Козерог.
const SIGN_STARTS = [
  ['01-20', 'Водолей'],
  ['02-19', 'Рыбы'],
  ['03-21', 'Овен'],
  ['04-20', 'Телец'],
  ['05-21', 'Близнецы'],
  ['06-21', 'Рак'],
  ['07-23', 'Лев'],
  ['08-23', 'Дева'],
  ['09-23', 'Весы'],
  ['10-23', 'Скорпион'],
  ['11-22', 'Стрелец'],
  ['12-22', 'Козерог'],
] as const

export type ZodiacSign = (typeof SIGN_STARTS)[number][1]

export function getZodiacSign(birthDate: Day): ZodiacSign {
  const monthDay = birthDate.slice(5)
  return SIGN_STARTS.findLast(([start]) => start <= monthDay)?.[1] ?? 'Козерог'
}

const SIGNS = SIGN_STARTS.map(([, sign]) => sign)

export const getZodiacIndex = (sign: ZodiacSign) => SIGNS.indexOf(sign)
