import type { ComponentProps } from 'react'
import { Icon, type IconName } from './Icon'
import styles from './IconButton.module.scss'

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'className'> {
  icon: IconName
  label: string
}

export function IconButton({ icon, label, ...props }: IconButtonProps) {
  return (
    <button type="button" title={label} {...props} className={styles.button} aria-label={label}>
      <Icon name={icon} size={18} />
    </button>
  )
}
