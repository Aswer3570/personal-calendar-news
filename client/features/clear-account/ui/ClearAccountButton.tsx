import { useState } from 'react'
import { Button, Dialog, ErrorMessage } from '@/client/shared/ui'
import { useClearAccount } from '../api/use-clear-account'
import styles from './ClearAccountButton.module.scss'

/** Без кнопки остаётся отрисованным: окно должно плавно закрыться и после очистки. */
export function ClearAccountButton({ isAvailable }: { isAvailable: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const clear = useClearAccount()
  const close = () => {
    clear.reset()
    setIsOpen(false)
  }

  return (
    <>
      {isAvailable && (
        <Button variant="quiet" onClick={() => setIsOpen(true)}>
          Очистить аккаунт
        </Button>
      )}
      <Dialog isOpen={isOpen} title="Очистить аккаунт?" onClose={close}>
        <p>
          Профиль, привычки с историей, карты, броски и отметки новостей удалятся. Вернуть их
          нельзя.
        </p>
        {clear.isError && <ErrorMessage message={clear.error.message} />}
        <div className={styles.actions}>
          <Button
            variant="danger"
            disabled={clear.isPending}
            onClick={() => clear.mutate(undefined, { onSuccess: close })}
          >
            Очистить аккаунт
          </Button>
          <Button variant="secondary" onClick={close}>
            Отмена
          </Button>
        </div>
      </Dialog>
    </>
  )
}
