import { z } from 'zod'
import { HABIT_COLORS, HABIT_TITLE_MAX_LENGTH } from '@/common/constants'
import { daySchema } from './day'

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Введите название привычки')
  .max(HABIT_TITLE_MAX_LENGTH, `Название не длиннее ${HABIT_TITLE_MAX_LENGTH} символов`)
const colorSchema = z.enum(HABIT_COLORS)

export const habitSchema = z.object({
  id: z.string(),
  title: titleSchema,
  color: colorSchema,
  createdOn: daySchema,
  /** С этого дня привычка скрыта. */
  archivedOn: daySchema.nullable(),
  marks: z.array(daySchema),
})
export type Habit = z.infer<typeof habitSchema>

export const newHabitSchema = z.object({
  title: titleSchema,
  color: colorSchema,
  createdOn: daySchema,
})
export type NewHabit = z.infer<typeof newHabitSchema>

export const habitChangesSchema = z
  .object({ title: titleSchema, color: colorSchema, archivedOn: daySchema.nullable() })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Нечего менять')
export type HabitChanges = z.infer<typeof habitChangesSchema>
