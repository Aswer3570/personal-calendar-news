import type { ComponentProps } from 'react'
import styles from './Button.module.scss'

interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'light' | 'secondary' | 'quiet' | 'danger'
}

export function Button({
  variant = 'primary',
  type = 'button',
  disabled = false,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      // Атрибут disabled сбросил бы фокус клавиатуры, пока идёт сохранение.
      aria-disabled={disabled || undefined}
      onClick={disabled ? (event) => event.preventDefault() : onClick}
    />
  )
}
