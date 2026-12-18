import { useId, type ReactNode } from 'react'
import styles from './Tile.module.scss'

interface TileProps {
  title: string
  kind?: 'plain' | 'flat' | 'sunset'
  /** Подпись под заголовком. */
  note?: string
  action?: ReactNode
  children: ReactNode
}

export function Tile({ title, kind = 'plain', note, action, children }: TileProps) {
  const titleId = useId()
  return (
    <section className={`${styles.tile} ${styles[kind]}`} aria-labelledby={titleId}>
      <div className={styles.heading}>
        <div className={styles.text}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {note && <p className={styles.note}>{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
