import type { TarotDraw } from '@/common/schemas'
import { Icon } from '@/client/shared/ui'
import styles from './ReversedNote.module.scss'

export function ReversedNote({ draw }: { draw: TarotDraw }) {
  if (!draw.reversed) return null
  return (
    <p className={styles.note}>
      <Icon name="info" size={18} />
      <span>
        Карта выпала вверх ногами, это не ошибка. В Таро так бывает, и значение у неё тогда другое.
      </span>
    </p>
  )
}
