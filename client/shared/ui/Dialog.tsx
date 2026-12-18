import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { Button } from './Button'
import styles from './Dialog.module.scss'
import { DialogContext } from './dialog-context'

interface DialogProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/** Отрисован всегда: содержимое само появляется при открытии и исчезает после анимации закрытия. */
export function Dialog({ isOpen, title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const isPressedOutside = useRef(false)
  const isDirty = useRef(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRendered, setIsRendered] = useState(isOpen)
  if (isOpen && !isRendered) setIsRendered(true)
  const titleId = useId()
  const requestClose = () => (isDirty.current ? setIsConfirming(true) : onClose())

  // Обычный эффект закрыл бы окно уже после удаления, и браузер не вернул бы фокус на кнопку.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen) {
      dialog.showModal()
      return () => dialog.close()
    }
    let isReopened = false
    void Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished)).then(() => {
      if (!isReopened) setIsRendered(false)
    })
    return () => {
      isReopened = true
    }
  }, [isOpen])

  const setIsDirty = useCallback((value: boolean) => {
    isDirty.current = value
  }, [])

  const discard = () => {
    // Сначала закрываем вопрос: иначе фокус вернётся в уже закрытое окно, а не на кнопку страницы.
    flushSync(() => setIsConfirming(false))
    onClose()
  }

  // Содержимое лежит во вложенном блоке, поэтому сам dialog получает только нажатия по фону.
  const isOutside = (event: MouseEvent) => event.target === event.currentTarget

  // Повторный Escape браузер не даёт отменить в onCancel и закрыл бы окно вместе с данными.
  const closeByEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    requestClose()
  }

  if (!isRendered) return null
  return (
    <dialog
      ref={ref}
      inert={!isOpen}
      className={styles.dialog}
      aria-labelledby={titleId}
      onKeyDown={closeByEscape}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        requestClose()
      }}
      onMouseDown={(event) => {
        // Второе нажатие двойного щелчка по кнопке попало бы на фон и сразу закрыло окно.
        isPressedOutside.current = isOutside(event) && event.detail === 1
      }}
      onClick={(event) => {
        // Выделение текста, отпущенное за краем окна, не должно его закрывать.
        if (isOutside(event) && isPressedOutside.current) requestClose()
      }}
    >
      <div className={styles.content}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <DialogContext value={{ setIsDirty, requestClose }}>{children}</DialogContext>
      </div>
      <Dialog
        isOpen={isConfirming}
        title="Закрыть без сохранения?"
        onClose={() => setIsConfirming(false)}
      >
        <p>Вы изменили данные, но не сохранили их. Если закрыть окно, изменения пропадут.</p>
        <div className={styles.actions}>
          <Button autoFocus onClick={() => setIsConfirming(false)}>
            Продолжить
          </Button>
          <Button variant="secondary" onClick={discard}>
            Закрыть без сохранения
          </Button>
        </div>
      </Dialog>
    </dialog>
  )
}
