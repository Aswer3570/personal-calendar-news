import type { CSSProperties } from 'react'
import styles from './DieCube.module.scss'
import { Pips } from './Pips'

const SIDES = [1, 2, 3, 4, 5, 6]

/** Поворот, при котором нужная грань смотрит на зрителя. Противоположные грани дают в сумме 7. */
const TURNS: Record<number, [x: number, y: number]> = {
  1: [0, 0],
  2: [-90, 0],
  3: [0, -90],
  4: [0, 90],
  5: [90, 0],
  6: [0, 180],
}

/** Бросок показывается при появлении. Без значения кубик крутится в ожидании. */
export function DieCube({ value }: { value: number | null }) {
  const [x, y] = TURNS[value ?? 1] ?? [0, 0]
  return (
    <div className={`${styles.throw} ${value === null ? styles.waiting : ''}`} aria-hidden="true">
      <div className={styles.tilt}>
        <div
          className={styles.cube}
          style={{ '--turn-x': `${x}deg`, '--turn-y': `${y}deg` } as CSSProperties}
        >
          {SIDES.map((side) => (
            <div key={side} className={styles.side}>
              <div className={styles.core} />
              <svg viewBox="0 0 100 100" className={styles.face}>
                <Pips value={side} />
              </svg>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.shadow} />
    </div>
  )
}
