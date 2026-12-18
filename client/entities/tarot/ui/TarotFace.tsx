import type { TarotDraw } from '@/common/schemas'
import { TAROT_CARDS } from '../config/cards'
import { CARD_SYMBOLS } from '../config/symbols'
import styles from './TarotFace.module.scss'

export function TarotFace({ draw }: { draw: TarotDraw }) {
  const card = TAROT_CARDS[draw.cardId]
  if (!card) return null
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={`${styles.face} ${draw.reversed ? styles.reversed : ''}`}>
        <span>{card.numeral}</span>
        <svg viewBox="0 0 64 64" className={styles.symbol}>
          {CARD_SYMBOLS[draw.cardId]}
        </svg>
        <span className={styles.name}>{card.name}</span>
      </div>
    </div>
  )
}
