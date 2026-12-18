import type { TarotDraw } from '@/common/schemas'
import { TAROT_CARDS } from '../config/cards'
import styles from './TarotMeaning.module.scss'

export function TarotMeaning({ draw }: { draw: TarotDraw }) {
  const card = TAROT_CARDS[draw.cardId]
  if (!card) return null
  return (
    <div className={styles.text}>
      <h3 className={styles.title}>{card.name}</h3>
      {draw.reversed && <p className={styles.position}>Перевёрнутая</p>}
      <p>{draw.reversed ? card.reversed : card.upright}</p>
    </div>
  )
}
