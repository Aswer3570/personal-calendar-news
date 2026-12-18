import { useState } from 'react'
import type { Profile } from '@/common/schemas'
import { Dialog, IconButton } from '@/client/shared/ui'
import { ProfileForm } from './ProfileForm'

export function EditProfileButton({ profile }: { profile: Profile }) {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  return (
    <>
      <IconButton icon="edit" label="Изменить профиль" onClick={() => setIsOpen(true)} />
      <Dialog isOpen={isOpen} title="Профиль" onClose={close}>
        <ProfileForm profile={profile} onSaved={close} />
      </Dialog>
    </>
  )
}
