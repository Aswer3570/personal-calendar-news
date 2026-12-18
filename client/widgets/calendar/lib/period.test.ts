import { expect, it } from 'vitest'
import { getPeriodDays, shiftPeriod } from './period'

it.each([
  ['2026-12-18', '2026-11-30', '2027-01-03', 35],
  ['2026-02-10', '2026-01-26', '2026-03-01', 35],
  ['2027-02-01', '2027-02-01', '2027-02-28', 28],
  ['2026-08-31', '2026-07-27', '2026-09-06', 42],
])('месяц %s: целые недели с понедельника', (anchor, first, last, length) => {
  const days = getPeriodDays(anchor, 'month')
  expect([days[0], days.at(-1), days.length]).toEqual([first, last, length])
})

it('неделя начинается с понедельника, даже если выбрано воскресенье', () => {
  const days = getPeriodDays('2026-12-20', 'week')
  expect([days[0], days.at(-1)]).toEqual(['2026-12-14', '2026-12-20'])
})

it('листает месяцы без пропусков', () => {
  expect(shiftPeriod('2026-01-31', 'month', 1)).toBe('2026-02-01')
  expect(shiftPeriod('2026-02-28', 'month', 1)).toBe('2026-03-01')
  expect(shiftPeriod('2026-01-15', 'month', -1)).toBe('2025-12-01')
  expect(shiftPeriod('2026-12-30', 'week', 1)).toBe('2027-01-06')
})
