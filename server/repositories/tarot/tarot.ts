import type { TarotDraw } from '@/common/schemas'
import type { Day } from '@/common/types'
import { getDatabase } from '@/server/database'

interface DrawRow {
  day: Day
  card_id: number
  reversed: number
}

const toDraw = (row: DrawRow): TarotDraw => ({
  day: row.day,
  cardId: row.card_id,
  reversed: row.reversed === 1,
})

export function findDraws(userId: number): TarotDraw[] {
  return getDatabase()
    .prepare<[number], DrawRow>(
      'SELECT day, card_id, reversed FROM tarot_draws WHERE user_id = ? ORDER BY day',
    )
    .all(userId)
    .map(toDraw)
}

/** Возвращает карту, которая осталась в базе: новую или вытянутую в этот день раньше. */
export function insertDrawOnce(userId: number, draw: TarotDraw): TarotDraw {
  const db = getDatabase()
  db.prepare(
    `INSERT INTO tarot_draws (user_id, day, card_id, reversed) VALUES (?, ?, ?, ?)
     ON CONFLICT DO NOTHING`,
  ).run(userId, draw.day, draw.cardId, draw.reversed ? 1 : 0)
  const row = db
    .prepare<[number, Day], DrawRow>(
      'SELECT day, card_id, reversed FROM tarot_draws WHERE user_id = ? AND day = ?',
    )
    .get(userId, draw.day)
  return row ? toDraw(row) : draw
}
