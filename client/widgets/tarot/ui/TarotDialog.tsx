import type { TarotDraw } from '@/common/schemas'
import type { Day } from '@/common/types'
import { CardBack, ReversedNote, TarotFace, TarotMeaning } from '@/client/entities/tarot'
import { formatDayMonth } from '@/client/shared/lib'
import { Button, Dialog, ErrorMessage } from '@/client/shared/ui'
import styles from './TarotDialog.module.scss'

interface TarotDialogProps {
  isOpen: boolean
  day: Day
  draw: TarotDraw | undefined
  error: string | null
  onRetry: () => void
  onClose: () => void
}

export function TarotDialog({ isOpen, day, draw, error, onRetry, onClose }: TarotDialogProps) {
  return (
    <Dialog isOpen={isOpen} title={`Карта на ${formatDayMonth(day)}`} onClose={onClose}>
      <div className={styles.stage} aria-hidden="true">
        <div className={`${styles.card} ${draw ? styles.open : styles.waiting}`}>
          <div className={styles.side}>
            <CardBack />
          </div>
          {draw && (
            <div className={`${styles.side} ${styles.front}`}>
              <TarotFace draw={draw} />
            </div>
          )}
        </div>
      </div>
      <div className={styles.result} aria-live="polite">
        {draw && (
          <div className={styles.meaning}>
            <TarotMeaning draw={draw} />
            <ReversedNote draw={draw} />
          </div>
        )}
      </div>
      {error && <ErrorMessage message={error} onRetry={onRetry} />}
      <div className={styles.actions}>
        <Button onClick={onClose}>{draw ? 'Готово' : 'Закрыть'}</Button>
      </div>
    </Dialog>
  )
}
