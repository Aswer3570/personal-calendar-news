import type { ReactNode } from 'react'
import { Icon, type IconName } from '@/client/shared/ui'
import styles from './StatCard.module.scss'

interface StatCardProps {
  label: string
  icon: IconName
  tone: 'blue' | 'orange' | 'violet'
  value: ReactNode
  note: string
}

export function StatCard({ label, icon, tone, value, note }: StatCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <p className={styles.label}>{label}</p>
        <span className={`${styles.icon} ${styles[tone]}`}>
          <Icon name={icon} size={18} />
        </span>
      </div>
      <p className={styles.value}>{value}</p>
      <p className={styles.note}>{note}</p>
    </div>
  )
}
