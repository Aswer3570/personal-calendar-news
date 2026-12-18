import styles from './DieFace.module.scss'
import { Pips } from './Pips'

export function DieFace({ value, size }: { value: number; size: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={styles.die}
      role="img"
      aria-label={String(value)}
    >
      <rect width="100" height="100" rx="26" />
      <Pips value={value} />
    </svg>
  )
}
