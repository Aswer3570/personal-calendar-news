import { randomInt } from 'node:crypto'
import { TAROT_CARD_COUNT } from '@/common/constants'
import type { TarotDraw } from '@/common/schemas'
import type { Day } from '@/common/types'
import { insertDrawOnce } from '@/server/repositories/tarot'

export function drawCard(
  userId: number,
  day: Day,
  random: (max: number) => number = randomInt,
): TarotDraw {
  return insertDrawOnce(userId, {
    day,
    cardId: random(TAROT_CARD_COUNT),
    reversed: random(2) === 1,
  })
}
