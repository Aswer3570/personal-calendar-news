import type { Day } from '@/common/types'
import { latestDayOnEarth } from '@/common/utils'
import { AppError } from '@/server/errors'
import { createAccount, findAccount } from '@/server/repositories/accounts'
import { DEMO_LOGIN, buildDemoAccount } from './demo-data'

export function ensureDemoAccount(today: Day, now = new Date()): number {
  if (process.env.DEMO_LOGIN !== 'true') {
    throw new AppError('forbidden', 'Демо-вход выключен')
  }
  if (today > latestDayOnEarth(now)) {
    throw new AppError(
      'validation',
      'Этот день ещё не наступил. Проверьте часы компьютера',
      'today',
    )
  }
  return findAccount(DEMO_LOGIN) ?? createAccount(buildDemoAccount(today, now.getTime()))
}
