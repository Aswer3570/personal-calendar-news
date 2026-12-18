import { Button, ErrorMessage } from '@/client/shared/ui'
import { useDemoLogin } from '../api/use-demo-login'

export function DemoLoginButton({ onSuccess }: { onSuccess: () => void }) {
  const login = useDemoLogin(onSuccess)
  return (
    <>
      <Button onClick={() => login.mutate()} disabled={login.isPending}>
        {login.isPending ? 'Входим…' : 'Войти'}
      </Button>
      {login.isError && <ErrorMessage message={login.error.message} />}
    </>
  )
}
