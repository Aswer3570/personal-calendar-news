import { describe, expect, it } from 'vitest'
import { calculateAge, findBirthDateProblem, isDay, latestDayOnEarth, shiftDay } from '.'

describe('isDay', () => {
  it.each(['2024-02-29', '2026-12-31', '1994-03-14'])('принимает %s', (day) => {
    expect(isDay(day)).toBe(true)
  })
  it.each(['2026-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-1-5', '', 'now'])(
    'отклоняет «%s»',
    (day) => {
      expect(isDay(day)).toBe(false)
    },
  )
})

describe('shiftDay', () => {
  it('переходит через месяц, год и 29 февраля', () => {
    expect(shiftDay('2026-01-01', -1)).toBe('2025-12-31')
    expect(shiftDay('2024-02-28', 1)).toBe('2024-02-29')
    expect(shiftDay('2026-02-28', 1)).toBe('2026-03-01')
  })
})

describe('latestDayOnEarth', () => {
  it('берёт самый восточный часовой пояс', () => {
    expect(latestDayOnEarth(new Date('2026-12-18T09:59:00Z'))).toBe('2026-12-18')
    expect(latestDayOnEarth(new Date('2026-12-18T10:00:00Z'))).toBe('2026-12-19')
  })
})

describe('calculateAge', () => {
  it('прибавляет год в день рождения, а не раньше', () => {
    expect(calculateAge('1994-03-14', '2026-03-13')).toBe(31)
    expect(calculateAge('1994-03-14', '2026-03-14')).toBe(32)
  })
  it('родившимся 29 февраля в невисокосный год прибавляет 1 марта', () => {
    expect(calculateAge('2000-02-29', '2026-02-28')).toBe(25)
    expect(calculateAge('2000-02-29', '2026-03-01')).toBe(26)
    expect(calculateAge('2000-02-29', '2028-02-29')).toBe(28)
  })
})

describe('findBirthDateProblem', () => {
  const today = '2026-12-18'
  it.each([
    ['2026-12-18', null],
    ['2026-12-19', 'future'],
    ['1906-12-18', null],
    ['1905-12-19', null],
    ['1905-12-18', 'too_old'],
    ['2001-02-29', 'invalid'],
  ])('%s: %s', (value, problem) => {
    expect(findBirthDateProblem(value, today)).toBe(problem)
  })
})
