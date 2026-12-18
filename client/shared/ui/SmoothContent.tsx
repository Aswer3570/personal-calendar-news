import { useEffect, useRef, type ReactNode } from 'react'
import { animate } from '@/client/shared/lib'
import styles from './SmoothContent.module.scss'

interface SmoothContentProps {
  /** Новое значение означает другое содержимое: оно создаётся заново и проявляется. */
  contentKey?: string
  children: ReactNode
}

/** Плавно меняет высоту вслед за содержимым. Внутрь другого SmoothContent не вкладывается. */
export function SmoothContent({ contentKey, children }: SmoothContentProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    let previous: { width: number; height: number } | null = null
    let animation: Animation | null = null
    const observer = new ResizeObserver(() => {
      const next = { width: inner.offsetWidth, height: inner.offsetHeight }
      // При изменении ширины окна анимация только отставала бы от него.
      if (previous && previous.width === next.width && previous.height !== next.height) {
        const from = animation?.playState === 'running' ? outer.offsetHeight : previous.height
        animation?.cancel()
        animation = animate(outer, [
          { height: `${from}px`, overflow: 'clip' },
          { height: `${next.height}px`, overflow: 'clip' },
        ])
      }
      previous = next
    })
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={outerRef} className={styles.outer}>
      <div ref={innerRef}>
        <div key={contentKey} className={styles.content}>
          {children}
        </div>
      </div>
    </div>
  )
}
