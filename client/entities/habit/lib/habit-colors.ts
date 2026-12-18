import type { HabitColor } from '@/common/constants'

export const HABIT_COLOR_NAMES: Record<HabitColor, string> = {
  blue: 'Синий',
  green: 'Зелёный',
  violet: 'Фиолетовый',
  orange: 'Оранжевый',
  red: 'Красный',
  teal: 'Бирюзовый',
}

export const getHabitColor = (color: HabitColor) => `var(--color-habit-${color})`
