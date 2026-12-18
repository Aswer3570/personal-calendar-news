import { useState } from 'react'
import { Button, ErrorMessage } from '@/client/shared/ui'
import { useResetFeedback } from '../api/use-reset-feedback'
import styles from './ResetFeedback.module.scss'

export function ResetFeedback() {
  const [isConfirming, setIsConfirming] = useState(false)
  const reset = useResetFeedback()

  if (!isConfirming) {
    return (
      <div>
        <Button variant="secondary" onClick={() => setIsConfirming(true)}>
          Сбросить адаптацию
        </Button>
      </div>
    )
  }
  return (
    <div className={styles.confirm}>
      <p>
        Все отметки и открытия новостей удалятся, скрытые новости вернутся. Интересы, профиль и
        привычки останутся.
      </p>
      {reset.isError && <ErrorMessage message={reset.error.message} />}
      <div className={styles.actions}>
        <Button variant="danger" disabled={reset.isPending} onClick={() => reset.mutate()}>
          Удалить отметки
        </Button>
        <Button autoFocus variant="secondary" onClick={() => setIsConfirming(false)}>
          Оставить
        </Button>
      </div>
    </div>
  )
}
