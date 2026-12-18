import type { UserState } from '@/common/schemas'
import { findRecentRolls } from '@/server/repositories/dice'
import { findFeedback } from '@/server/repositories/feedback'
import { findHabits } from '@/server/repositories/habits'
import { findProfile } from '@/server/repositories/profiles'
import { findDraws } from '@/server/repositories/tarot'

export function getUserState(userId: number): UserState {
  return {
    profile: findProfile(userId),
    habits: findHabits(userId),
    tarot: findDraws(userId),
    dice: findRecentRolls(userId),
    feedback: findFeedback(userId),
  }
}
