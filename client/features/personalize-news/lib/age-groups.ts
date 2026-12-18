import type { Topic } from '@/common/constants'

export interface AgeGroup {
  from: number
  name: string
  topics: readonly Topic[]
}

// Условное правило приложения, а не статистика: см. docs/logic.md.
const AGE_GROUPS: readonly AgeGroup[] = [
  { from: 60, name: 'от 60 лет', topics: ['society', 'politics'] },
  { from: 45, name: '45–59 лет', topics: ['economy', 'politics'] },
  { from: 25, name: '25–44 года', topics: ['economy', 'tech'] },
  { from: 18, name: '18–24 года', topics: ['games', 'cinema'] },
  { from: 0, name: 'до 18 лет', topics: ['games', 'science'] },
]

export const ADULT_AGE = 18

export const findAgeGroup = (age: number) => AGE_GROUPS.find(({ from }) => age >= from)
