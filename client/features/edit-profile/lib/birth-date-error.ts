import { MAX_AGE } from '@/common/constants'
import type { Day } from '@/common/types'
import { findBirthDateProblem } from '@/common/utils'

export function getBirthDateError(value: string, today: Day): string | null {
  if (value === '') return 'Укажите дату рождения полностью: день, месяц и год'
  switch (findBirthDateProblem(value, today)) {
    case 'invalid':
      return 'Такой даты не существует. Проверьте день, месяц и год'
    case 'future':
      return 'Эта дата ещё не наступила. Проверьте год'
    case 'too_old':
      return `Получается больше ${MAX_AGE} лет. Проверьте год`
    case null:
      return null
  }
}
