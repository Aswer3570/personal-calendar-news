import { describe, expect, it } from 'vitest'
import { shiftDay } from '@/common/utils'
import { getAffirmation, getHoroscope } from './daily-texts'

const DAY = '2026-12-18'
const SIGNS = Array.from({ length: 12 }, (_, index) => index)

describe('тексты дня', () => {
  it('для одного дня и знака не меняются', () => {
    expect(getAffirmation(DAY)).toBe(getAffirmation(DAY))
    expect(getHoroscope(DAY, 3)).toBe(getHoroscope(DAY, 3))
  })

  it('у всех знаков в один день разные', () => {
    expect(new Set(SIGNS.map((sign) => getHoroscope(DAY, sign))).size).toBe(12)
  })

  it('за год у одного знака ни разу не повторяются, установки не повторяются месяц', () => {
    const days = Array.from({ length: 365 }, (_, index) => shiftDay(DAY, index))
    expect(new Set(days.map((day) => getHoroscope(day, 0))).size).toBe(365)
    expect(new Set(days.slice(0, 31).map(getAffirmation)).size).toBe(31)
  })

  it('есть и для дат до 1970 года', () => {
    expect(getAffirmation('1950-05-05')).toBeTruthy()
    expect(getHoroscope('1950-05-05', 11)).not.toContain('undefined')
  })
})
