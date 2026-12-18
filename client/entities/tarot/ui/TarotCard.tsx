import type { TarotDraw } from '@/common/schemas'
import { ReversedNote } from './ReversedNote'
import styles from './TarotCard.module.scss'
import { TarotFace } from './TarotFace'
import { TarotMeaning } from './TarotMeaning'

export function TarotCard({ draw }: { draw: TarotDraw }) {
  return (
    <div className={styles.card}>
      <div className={styles.result}>
        <TarotFace draw={draw} />
        <TarotMeaning draw={draw} />
      </div>
      <ReversedNote draw={draw} />
    </div>
  )
}
