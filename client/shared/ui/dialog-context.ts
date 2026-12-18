import { createContext, useContext, useLayoutEffect } from 'react'

interface DialogControls {
  setIsDirty: (isDirty: boolean) => void
  requestClose: () => void
}

export const DialogContext = createContext<DialogControls | null>(null)

/** Сообщает окну о несохранённых данных и отдаёт его закрытие. Вне окна возвращает null. */
export function useDialogClose(isDirty: boolean): (() => void) | null {
  const dialog = useContext(DialogContext)
  const setIsDirty = dialog?.setIsDirty
  // Обычный эффект опаздывает: нажатие на фон сразу после правки увидело бы старое значение.
  useLayoutEffect(() => setIsDirty?.(isDirty), [setIsDirty, isDirty])
  return dialog?.requestClose ?? null
}
