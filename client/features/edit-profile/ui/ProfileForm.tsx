import { useId, useState, type FormEvent } from 'react'
import { NAME_MAX_LENGTH, TOPICS, type Topic } from '@/common/constants'
import type { Profile } from '@/common/schemas'
import { toLocalDay } from '@/common/utils'
import { TOPIC_NAMES } from '@/client/entities/profile'
import { Button, ErrorMessage, useDialogClose } from '@/client/shared/ui'
import { useSaveProfile } from '../api/use-save-profile'
import { getBirthDateError } from '../lib/birth-date-error'
import styles from './ProfileForm.module.scss'

interface ProfileFormProps {
  profile: Profile | null
  onSaved?: () => void
}

export function ProfileForm({ profile, onSaved }: ProfileFormProps) {
  const [name, setName] = useState(profile?.name ?? '')
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? '')
  const [interests, setInterests] = useState<Topic[]>(profile?.interests ?? [])
  const [useAge, setUseAge] = useState(profile?.useAge ?? true)
  const [dateError, setDateError] = useState<string | null>(null)
  const save = useSaveProfile()
  const id = useId()
  const initialInterests = profile?.interests ?? []
  const closeDialog = useDialogClose(
    name.trim() !== (profile?.name ?? '') ||
      birthDate !== (profile?.birthDate ?? '') ||
      useAge !== (profile?.useAge ?? true) ||
      interests.length !== initialInterests.length ||
      interests.some((topic) => !initialInterests.includes(topic)),
  )

  const toggleTopic = (topic: Topic) =>
    setInterests((current) =>
      current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic],
    )

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const error = getBirthDateError(birthDate, toLocalDay(new Date()))
    setDateError(error)
    if (error) {
      document.getElementById(`${id}-date`)?.focus()
      return
    }
    save.mutate(
      { name: name.trim() || null, birthDate, interests, useAge },
      { onSuccess: () => onSaved?.() },
    )
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>Имя, если хотите</label>
        <input
          id={`${id}-name`}
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-date`}>Дата рождения</label>
        <input
          id={`${id}-date`}
          type="date"
          value={birthDate}
          aria-invalid={dateError !== null}
          aria-describedby={dateError ? `${id}-date-error` : undefined}
          onChange={(event) => {
            setBirthDate(event.target.value)
            setDateError(null)
          }}
        />
        {dateError && (
          <p id={`${id}-date-error`} className={styles.error} role="alert">
            {dateError}
          </p>
        )}
      </div>

      <fieldset className={styles.topics}>
        <legend>О чём показывать новости</legend>
        {TOPICS.map((topic) => (
          <label key={topic} className={styles.topic}>
            <input
              type="checkbox"
              checked={interests.includes(topic)}
              onChange={() => toggleTopic(topic)}
            />
            {TOPIC_NAMES[topic]}
          </label>
        ))}
      </fieldset>

      <label className={styles.age}>
        <input
          type="checkbox"
          checked={useAge}
          onChange={(event) => setUseAge(event.target.checked)}
        />
        Немного учитывать возраст при подборе новостей
      </label>

      {save.isError && <ErrorMessage message={save.error.message} />}

      <div className={styles.actions}>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Сохраняем…' : 'Сохранить профиль'}
        </Button>
        {closeDialog && (
          <Button variant="secondary" onClick={closeDialog}>
            Отмена
          </Button>
        )}
      </div>
    </form>
  )
}
