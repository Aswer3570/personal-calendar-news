import { describe, expect, it } from 'vitest'
import type { Habit } from '@/common/schemas'
import { getDayProgress, getHistory, getStreak, isHabitActive } from './habit-days'

const TODAY = '2026-01-02'
const habit = (fields: Partial<Habit>): Habit => ({
  id: 'a',
  title: 'Бег',
  color: 'blue',
  createdOn: '2025-12-01',
  archivedOn: null,
  marks: [],
  ...fields,
})

describe('getStreak', () => {
  it.each([
    ['нет отметок', [], 0],
    ['через границу года', ['2025-12-31', '2026-01-01', '2026-01-02'], 3],
    ['сегодня ещё не отмечено', ['2025-12-31', '2026-01-01'], 2],
    ['пропущен вчерашний день', ['2025-12-30', '2025-12-31'], 0],
    ['пропуск в середине', ['2025-12-29', '2025-12-31', '2026-01-01', '2026-01-02'], 3],
  ])('%s', (_, marks, expected) => {
    expect(getStreak(habit({ marks }), TODAY)).toBe(expected)
  })
})

describe('getHistory', () => {
  it('показывает 30 дней по сегодня и отличает пропуск от дней до начала', () => {
    const history = getHistory(habit({ createdOn: '2025-12-31', marks: ['2026-01-01'] }), TODAY)
    expect(history).toHaveLength(30)
    expect(history[0]?.day).toBe('2025-12-04')
    expect(history.slice(-4).map(({ status }) => status)).toEqual([
      'before_start',
      'missed',
      'done',
      'missed',
    ])
  })
  it('отметка до создания сдвигает начало', () => {
    const history = getHistory(habit({ createdOn: TODAY, marks: ['2025-12-31'] }), TODAY)
    expect(history.slice(-4).map(({ status }) => status)).toEqual([
      'before_start',
      'done',
      'missed',
      'missed',
    ])
  })
})

describe('архив и доля выполнения', () => {
  it('привычка скрыта с дня архивирования', () => {
    const archived = habit({ archivedOn: '2026-01-01' })
    expect(isHabitActive(archived, '2025-12-31')).toBe(true)
    expect(isHabitActive(archived, '2026-01-01')).toBe(false)
  })
  it('учитывает только начатые и не убранные в архив', () => {
    const habits = [
      habit({ marks: [TODAY] }),
      habit({}),
      habit({ createdOn: '2026-01-03' }),
      habit({ archivedOn: TODAY, marks: [TODAY] }),
    ]
    expect(getDayProgress(habits, TODAY)).toEqual({ done: 1, total: 2 })
  })
})
