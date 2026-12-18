import { describe, expect, it } from 'vitest'
import { DELETE as removeMark, PUT as putMark } from '@/app/api/habits/[id]/marks/[day]/route'
import { DELETE as removeHabit, PATCH as patchHabit } from '@/app/api/habits/[id]/route'
import { POST as postHabit } from '@/app/api/habits/route'
import { GET as getState } from '@/app/api/state/route'
import type { Habit } from '@/common/schemas'
import { TODAY, addOtherUser, request, setupDatabase, signIn } from './helpers'

const NEW_HABIT = { title: 'Зарядка', color: 'teal', createdOn: TODAY }

const readHabits = async (token: string): Promise<Habit[]> =>
  (await (await getState(request('GET', { token }))).json()).habits
const readHabit = async (token: string, id: string) =>
  (await readHabits(token)).find((habit) => habit.id === id)

async function create(token: string): Promise<Habit> {
  const response = await postHabit(request('POST', { token, body: NEW_HABIT }))
  expect(response.status).toBe(201)
  return response.json()
}
const mark = (token: string, id: string, day: string) =>
  putMark(request('PUT', { token }), { params: Promise.resolve({ id, day }) })
const unmark = (token: string, id: string, day: string) =>
  removeMark(request('DELETE', { token }), { params: Promise.resolve({ id, day }) })
const change = (token: string, id: string, body: unknown) =>
  patchHabit(request('PATCH', { token, body }), { params: Promise.resolve({ id }) })
const remove = (token: string, id: string) =>
  removeHabit(request('DELETE', { token }), { params: Promise.resolve({ id }) })

setupDatabase()

describe('привычки', () => {
  it('новая привычка появляется последней и без отметок', async () => {
    const token = await signIn()
    const created = await create(token)
    expect((await readHabits(token)).at(-1)).toEqual(created)
    expect(created).toMatchObject({ ...NEW_HABIT, archivedOn: null, marks: [] })
  })

  it.each([
    ['пустое название', { ...NEW_HABIT, title: '   ' }, 'title'],
    ['неизвестный цвет', { ...NEW_HABIT, color: 'pink' }, 'color'],
    ['день из будущего', { ...NEW_HABIT, createdOn: '2026-12-25' }, 'createdOn'],
  ])('не создаётся: %s', async (_, body, field) => {
    const token = await signIn()
    const response = await postHabit(request('POST', { token, body }))
    expect(response.status).toBe(400)
    expect((await response.json()).error.field).toBe(field)
  })

  it('переименование и архив сохраняют историю', async () => {
    const token = await signIn()
    const { id } = await create(token)
    await mark(token, id, '2026-12-17')
    await change(token, id, { title: 'Разминка' })
    await change(token, id, { archivedOn: TODAY })
    const expected = { title: 'Разминка', color: 'teal', marks: ['2026-12-17'] }
    expect(await readHabit(token, id)).toMatchObject({ ...expected, archivedOn: TODAY })
    await change(token, id, { archivedOn: null })
    expect(await readHabit(token, id)).toMatchObject({ ...expected, archivedOn: null })
  })

  it('пустое изменение отклоняется', async () => {
    const token = await signIn()
    const { id } = await create(token)
    expect((await change(token, id, {})).status).toBe(400)
  })

  it('удаление стирает привычку, повторное не считается ошибкой', async () => {
    const token = await signIn()
    const { id } = await create(token)
    await mark(token, id, TODAY)
    expect((await remove(token, id)).status).toBe(204)
    expect((await remove(token, id)).status).toBe(204)
    expect(await readHabit(token, id)).toBeUndefined()
  })
})

describe('отметки', () => {
  it('относятся только к своему дню, повтор ничего не меняет', async () => {
    const token = await signIn()
    const { id } = await create(token)
    await mark(token, id, TODAY)
    await mark(token, id, TODAY)
    await mark(token, id, '2026-12-10')
    expect((await readHabit(token, id))?.marks).toEqual(['2026-12-10', TODAY])
    await unmark(token, id, TODAY)
    expect((await unmark(token, id, TODAY)).status).toBe(204)
    expect((await readHabit(token, id))?.marks).toEqual(['2026-12-10'])
  })

  it('нельзя поставить на будущий и несуществующий день', async () => {
    const token = await signIn()
    const { id } = await create(token)
    expect((await mark(token, id, '2026-12-20')).status).toBe(400)
    expect((await mark(token, id, '2026-02-30')).status).toBe(400)
    expect((await readHabit(token, id))?.marks).toEqual([])
  })

  it('в архиве можно отметить только дни до архивирования', async () => {
    const token = await signIn()
    const { id } = await create(token)
    await change(token, id, { archivedOn: '2026-12-17' })
    expect((await mark(token, id, '2026-12-16')).status).toBe(204)
    expect((await mark(token, id, '2026-12-17')).status).toBe(400)
  })
})

it('чужую привычку нельзя увидеть, отметить, изменить и удалить', async () => {
  const owner = await signIn()
  const { id } = await create(owner)
  await mark(owner, id, TODAY)
  const before = await readHabit(owner, id)
  const other = addOtherUser()

  expect(await readHabits(other)).toEqual([])
  expect((await mark(other, id, '2026-12-10')).status).toBe(404)
  expect((await unmark(other, id, TODAY)).status).toBe(404)
  expect((await change(other, id, { title: 'Чужое' })).status).toBe(404)
  await remove(other, id)
  expect(await readHabit(owner, id)).toEqual(before)
})
