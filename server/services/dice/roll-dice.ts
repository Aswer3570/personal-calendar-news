import { randomInt } from 'node:crypto'
import { DICE_SIDES } from '@/common/constants'
import type { DiceRoll } from '@/common/schemas'
import type { Day } from '@/common/types'
import { insertRoll } from '@/server/repositories/dice'

export function rollDice(
  userId: number,
  day: Day,
  random: (max: number) => number = randomInt,
  now = Date.now(),
): DiceRoll {
  return insertRoll(userId, day, random(DICE_SIDES) + 1, now)
}
