import { MAX_AGE } from '@/common/constants'
import type { Profile } from '@/common/schemas'
import { findBirthDateProblem, latestDayOnEarth, type BirthDateProblem } from '@/common/utils'
import { AppError } from '@/server/errors'
import { upsertProfile } from '@/server/repositories/profiles'

const MESSAGES: Record<BirthDateProblem, string> = {
  invalid: 'Такой даты не существует',
  future: 'Дата рождения не может быть в будущем',
  too_old: `Возраст не может быть больше ${MAX_AGE} лет`,
}

export function saveProfile(userId: number, profile: Profile, now = new Date()): Profile {
  const problem = findBirthDateProblem(profile.birthDate, latestDayOnEarth(now))
  if (problem) throw new AppError('validation', MESSAGES[problem], 'birthDate')
  upsertProfile(userId, profile)
  return profile
}
