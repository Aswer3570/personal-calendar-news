import { Button, ErrorMessage } from '@/client/shared/ui'
import { useLogout } from '../api/use-logout'

export function LogoutButton({ onSuccess }: { onSuccess: () => void }) {
  const logout = useLogout(onSuccess)
  return (
    <>
      <Button variant="quiet" onClick={() => logout.mutate()} disabled={logout.isPending}>
        Выйти
      </Button>
      {logout.isError && <ErrorMessage message={logout.error.message} />}
    </>
  )
}
