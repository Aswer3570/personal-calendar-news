// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { UserState } from '@/common/schemas'
import { userStateQuery } from '@/client/shared/api'
import { HabitCheckbox } from './HabitCheckbox'

const DAY = '2026-12-18'
const STATE: UserState = {
  profile: null,
  tarot: [],
  dice: [],
  feedback: [],
  habits: [{ id: 'a', title: 'Бег', color: 'blue', createdOn: DAY, archivedOn: null, marks: [] }],
}
const fetchMock = vi.fn<typeof fetch>()

function Harness() {
  const { data } = useQuery({ ...userStateQuery, staleTime: Infinity })
  const habit = data?.habits[0]
  return habit ? <HabitCheckbox habit={habit} day={DAY} disabled={false} /> : null
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient()
  client.setQueryData(userStateQuery.queryKey, STATE)
  render(
    <QueryClientProvider client={client}>
      <Harness />
    </QueryClientProvider>,
  )
})
afterEach(() => {
  cleanup()
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

const checkbox = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Бег' })

it('отметка видна до ответа сервера и возвращается назад при ошибке', async () => {
  let fail = () => {}
  fetchMock.mockReturnValue(new Promise((_, reject) => (fail = () => reject(new TypeError()))))
  await userEvent.click(checkbox())
  await waitFor(() => expect(checkbox().checked).toBe(true))
  fail()
  expect((await screen.findByRole('alert')).textContent).toMatch(/Отметка не сохранилась/)
  expect(checkbox().checked).toBe(false)
})

it('быстрые нажатия уходят на сервер по очереди', async () => {
  const finish: (() => void)[] = []
  fetchMock.mockImplementation(
    () => new Promise((resolve) => finish.push(() => resolve(new Response(null, { status: 204 })))),
  )
  await userEvent.click(checkbox())
  await waitFor(() => expect(checkbox().checked).toBe(true))
  await userEvent.click(checkbox())
  await waitFor(() => expect(checkbox().checked).toBe(false))
  expect(fetchMock).toHaveBeenCalledTimes(1)
  finish[0]?.()
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  expect(fetchMock.mock.calls.map(([, init]) => init?.method)).toEqual(['PUT', 'DELETE'])
})
