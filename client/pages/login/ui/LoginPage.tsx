'use client'

import { useRouter } from 'next/navigation'
import { DemoLoginButton } from '@/client/features/demo-login'
import { Icon } from '@/client/shared/ui'
import styles from './LoginPage.module.scss'

export function LoginPage() {
  const router = useRouter()
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cover} aria-hidden="true">
          <span className={styles.logo}>
            <Icon name="calendar" size={28} />
          </span>
        </div>
        <h1 className={styles.title}>Личный календарь и новости</h1>
        <p>Привычки, день и новости по вашим интересам на одной странице.</p>
        <DemoLoginButton onSuccess={() => router.replace('/')} />
        <p className={styles.hint}>
          Откроется готовый демо-аккаунт. Пароль не нужен, данные можно изменить или очистить.
        </p>
      </div>
    </main>
  )
}
