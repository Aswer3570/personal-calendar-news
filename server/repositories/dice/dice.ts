import { DICE_HISTORY_LENGTH } from '@/common/constants'
import type { DiceRoll } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getDatabase } from '@/server/database'

export function findRecentRolls(userId: number): DiceRoll[] {
  return getDatabase()
    .prepare<[number, number], DiceRoll>(
      `SELECT id, day, value FROM (
         SELECT id, day, value, row_number() OVER (PARTITION BY day ORDER BY id DESC) AS position
         FROM dice_rolls WHERE user_id = ?
       ) WHERE position <= ? ORDER BY id`,
    )
    .all(userId, DICE_HISTORY_LENGTH)
}

export function insertRoll(userId: number, day: Day, value: number, rolledAt: number): DiceRoll {
  const { lastInsertRowid } = getDatabase()
    .prepare('INSERT INTO dice_rolls (user_id, day, value, rolled_at) VALUES (?, ?, ?, ?)')
    .run(userId, day, value, rolledAt)
  return { id: Number(lastInsertRowid), day, value }
}
