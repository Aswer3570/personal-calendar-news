import { describe, expect, it, vi } from 'vitest'
import { DELETE as clearData } from '@/app/api/account/data/route'
import { DELETE as deleteOne, PUT as putOne } from '@/app/api/feedback/[articleId]/route'
import { DELETE as deleteAll } from '@/app/api/feedback/route'
import { GET as getState } from '@/app/api/state/route'
import type { FeedbackRequest, UserState } from '@/common/schemas'
import { getDatabase } from '@/server/database'
import { addOtherUser, request, setupDatabase, signIn } from './helpers'

const FIRST = '0123456789abcdef'
const SECOND = 'fedcba9876543210'
const MARK: FeedbackRequest = {
  sourceId: 'habr',
  title: 'Образец',
  topics: ['tech', 'science'],
  verdict: 'down',
  opened: false,
}

const context = (articleId: string) => ({ params: Promise.resolve({ articleId }) })
const put = (token: string | undefined, body: unknown = MARK, id = FIRST) =>
  putOne(request('PUT', { token, body }), context(id))
const remove = (token: string, id = FIRST) => deleteOne(request('DELETE', { token }), context(id))
const readState = async (token: string): Promise<UserState> =>
  (await getState(request('GET', { token }))).json()
const readFeedback = async (token: string) => (await readState(token)).feedback

setupDatabase()

it('отметка сохраняется с темами, повтор её заменяет, а не добавляет', async () => {
  const token = await signIn()
  expect((await put(token)).status).toBe(204)
  expect((await put(token)).status).toBe(204)
  expect(await readFeedback(token)).toEqual([{ articleId: FIRST, ...MARK }])

  await put(token, { ...MARK, verdict: 'up', opened: true, topics: ['tech'] })
  expect(await readFeedback(token)).toEqual([
    { articleId: FIRST, ...MARK, verdict: 'up', opened: true, topics: ['tech'] },
  ])
})

it('новость без темы тоже можно отметить', async () => {
  const token = await signIn()
  expect((await put(token, { ...MARK, topics: [] })).status).toBe(204)
  expect(await readFeedback(token)).toEqual([{ articleId: FIRST, ...MARK, topics: [] }])
})

it('новые отметки идут первыми, отмена убирает только свою', async () => {
  const token = await signIn()
  await put(token)
  vi.setSystemTime(Date.now() + 1000)
  await put(token, MARK, SECOND)
  expect((await readFeedback(token)).map(({ articleId }) => articleId)).toEqual([SECOND, FIRST])
  await remove(token, SECOND)
  expect((await remove(token, SECOND)).status).toBe(204)
  expect((await readFeedback(token)).map(({ articleId }) => articleId)).toEqual([FIRST])
})

it('сброс удаляет все отметки и не трогает интересы и привычки', async () => {
  const token = await signIn()
  const before = await readState(token)
  await put(token)
  await put(token, { ...MARK, verdict: 'none', opened: true }, SECOND)
  expect((await deleteAll(request('DELETE', { token }))).status).toBe(204)
  expect(await readState(token)).toEqual(before)
  expect(getDatabase().prepare('SELECT * FROM news_feedback_topics').all()).toEqual([])
})

it('очистка аккаунта удаляет и отметки', async () => {
  const token = await signIn()
  await put(token)
  await clearData(request('DELETE', { token }))
  expect(await readFeedback(token)).toEqual([])
})

describe('доступ и проверка данных', () => {
  it('чужие отметки не видны и не удаляются', async () => {
    const owner = await signIn()
    const other = addOtherUser()
    await put(owner)
    expect(await readFeedback(other)).toEqual([])
    await remove(other)
    await deleteAll(request('DELETE', { token: other }))
    expect(await readFeedback(owner)).toHaveLength(1)
  })

  it('без сессии отметить и сбросить нельзя', async () => {
    expect((await put(undefined)).status).toBe(401)
    expect((await deleteAll(request('DELETE'))).status).toBe(401)
  })

  it.each([
    ['пустая отметка', { ...MARK, verdict: 'none' }],
    ['неизвестная тема', { ...MARK, topics: ['weather'] }],
    ['повтор темы', { ...MARK, topics: ['tech', 'tech'] }],
    ['не объект', null],
  ])('отклоняет: %s', async (_, body) => {
    expect((await put(await signIn(), body)).status).toBe(400)
  })

  it('отклоняет неверный номер новости', async () => {
    expect((await put(await signIn(), MARK, '../state')).status).toBe(400)
  })
})
