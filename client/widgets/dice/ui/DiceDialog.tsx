import type { DiceRoll } from '@/common/schemas'
import { DieCube } from '@/client/entities/die'
import { Button, Dialog, ErrorMessage } from '@/client/shared/ui'
import styles from './DiceDialog.module.scss'

interface DiceDialogProps {
  isOpen: boolean
  roll: DiceRoll | undefined
  isPending: boolean
  error: string | null
  onRoll: () => void
  onClose: () => void
}

export function DiceDialog({ isOpen, roll, isPending, error, onRoll, onClose }: DiceDialogProps) {
  return (
    <Dialog isOpen={isOpen} title="Бросок кубика" onClose={onClose}>
      <div className={styles.stage}>
        {/* key перезапускает анимацию, даже если выпало то же число. */}
        {!error && <DieCube key={roll?.id ?? 'waiting'} value={roll?.value ?? null} />}
      </div>
      <div className={styles.result} aria-live="polite">
        {roll && (
          <p key={roll.id} className={styles.value}>
            Выпало {roll.value}
          </p>
        )}
      </div>
      {error && <ErrorMessage message={error} />}
      <div className={styles.actions}>
        <Button disabled={isPending} onClick={onRoll}>
          Бросить ещё раз
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Готово
        </Button>
      </div>
    </Dialog>
  )
}
