// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ProfileForm } from './ProfileForm'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => vi.stubGlobal('fetch', fetchMock))
afterEach(() => {
  cleanup()
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

function renderForm(onSaved = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProfileForm profile={null} onSaved={onSaved} />
    </QueryClientProvider>,
  )
  return onSaved
}
const setDate = (value: string) =>
  fireEvent.change(screen.getByLabelText('Дата рождения'), { target: { value } })
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Сохранить профиль' }))

it.each([
  ['', /полностью/],
  ['2999-01-01', /не наступила/],
  ['1800-01-01', /больше 120 лет/],
])('дата «%s»: ошибка у поля, запроса нет', async (value, message) => {
  renderForm()
  setDate(value)
  await submit()
  expect(screen.getByRole('alert').textContent).toMatch(message)
  expect(screen.getByLabelText('Дата рождения').getAttribute('aria-invalid')).toBe('true')
  expect(fetchMock).not.toHaveBeenCalled()
})

it('отправляет верный профиль', async () => {
  fetchMock.mockImplementation(async (_, init) => new Response(String(init?.body)))
  const onSaved = renderForm()
  setDate('1994-03-14')
  await userEvent.click(screen.getByLabelText('Наука'))
  await submit()
  await waitFor(() => expect(onSaved).toHaveBeenCalled())
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
    name: null,
    birthDate: '1994-03-14',
    interests: ['science'],
    useAge: true,
  })
})

it('показывает ошибку сервера и сохраняет введённое', async () => {
  fetchMock.mockRejectedValue(new TypeError('offline'))
  const onSaved = renderForm()
  setDate('1994-03-14')
  await submit()
  expect((await screen.findByRole('alert')).textContent).toMatch(/Нет связи/)
  expect(screen.getByLabelText<HTMLInputElement>('Дата рождения').value).toBe('1994-03-14')
  expect(onSaved).not.toHaveBeenCalled()
})
