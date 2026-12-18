import { expect, it } from 'vitest'
import type { Habit } from '@/common/schemas'
import { getBestStreak, getMonthResult, getWeekShares } from './overview-stats'

const TODAY = '2027-01-02'
const habit = (title: string, marks: string[], archivedOn: string | null = null): Habit => ({
  id: title,
  title,
  color: 'blue',
  createdOn: '2026-12-31',
  archivedOn,
  marks,
})

it('без привычек процентов и серии нет', () => {
  expect(getWeekShares([], TODAY).every(({ percent }) => percent === null)).toBe(true)
  expect(getMonthResult([], TODAY)).toEqual({ done: 0, total: 0, percent: null })
  expect(getBestStreak([], TODAY)).toBeNull()
})

it('неделя заканчивается выбранным днём и переходит через год', () => {
  const week = getWeekShares([habit('Бег', ['2027-01-01']), habit('Сон', [])], TODAY)
  expect(week.map(({ day }) => day)).toEqual([
    '2026-12-27',
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
  ])
  expect(week.map(({ percent }) => percent)).toEqual([null, null, null, null, 0, 50, 0])
})

it('месяц считает только дни, когда привычка уже была', () => {
  expect(getMonthResult([habit('Бег', ['2027-01-01'])], TODAY)).toEqual({
    done: 1,
    total: 3,
    percent: 33,
  })
})

it('лучшая серия не берётся из архива', () => {
  const habits = [
    habit('Архив', ['2026-12-31', '2027-01-01', TODAY], TODAY),
    habit('Бег', ['2027-01-01', TODAY]),
  ]
  expect(getBestStreak(habits, TODAY)).toEqual({ days: 2, title: 'Бег' })
})
