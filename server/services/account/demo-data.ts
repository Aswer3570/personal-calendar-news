import { randomUUID } from 'node:crypto'
import type { Day } from '@/common/types'
import { shiftDay } from '@/common/utils'
import type { NewAccount } from '@/server/repositories/accounts'

export const DEMO_LOGIN = 'demo'
const HISTORY_DAYS = 30

const DEMO_HABITS = [
  { title: 'Читать 20 минут', color: 'blue', isDone: (index: number) => index % 5 !== 3 },
  { title: 'Пройти 8000 шагов', color: 'green', isDone: (index: number) => index % 3 !== 1 },
  { title: 'Лечь до полуночи', color: 'violet', isDone: (index: number) => index % 7 < 4 },
] as const

export function buildDemoAccount(today: Day, createdAt: number): NewAccount {
  const history = Array.from({ length: HISTORY_DAYS }, (_, index) => shiftDay(today, -1 - index))
  return {
    login: DEMO_LOGIN,
    createdAt,
    profile: {
      name: 'Саша',
      birthDate: '1994-03-14',
      interests: ['tech', 'science'],
      useAge: true,
    },
    habits: DEMO_HABITS.map(({ title, color, isDone }) => ({
      id: randomUUID(),
      title,
      color,
      createdOn: shiftDay(today, -HISTORY_DAYS),
      marks: history.filter((_, index) => isDone(index)),
    })),
  }
}
