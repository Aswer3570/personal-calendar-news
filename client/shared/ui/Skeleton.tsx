import styles from './Skeleton.module.scss'

interface SkeletonProps {
  label: string
  height: number
}

export function Skeleton({ label, height }: SkeletonProps) {
  return <div className={styles.skeleton} style={{ height }} role="status" aria-label={label} />
}
