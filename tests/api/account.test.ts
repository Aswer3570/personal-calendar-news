import { describe, expect, it, vi } from 'vitest'
import { DELETE as clearData } from '@/app/api/account/data/route'
import { POST as login } from '@/app/api/auth/login/route'
import { POST as logout } from '@/app/api/auth/logout/route'
import { PUT as putProfile } from '@/app/api/profile/route'
import { GET as getState } from '@/app/api/state/route'
import type { Profile } from '@/common/schemas'
import { SESSION_LIFETIME_MS, findUser } from '@/server/auth'
import { getDatabase } from '@/server/database'
import { TODAY, addOtherUser, request, setupDatabase, signIn } from './helpers'

const PROFILE: Profile = {
  name: 'Женя',
  birthDate: '2000-02-29',
  interests: ['sport', 'cinema'],
  useAge: false,
}

const readProfile = async (token: string) =>
  (await (await getState(request('GET', { token }))).json()).profile
const count = (table: string) =>
  getDatabase().prepare(`SELECT count(*) AS total FROM ${table}`).get() as { total: number }

setupDatabase()

describe('вход', () => {
  it('создаёт готовый аккаунт с профилем и историей привычек', async () => {
    const profile = await readProfile(await signIn())
    expect(profile).toMatchObject({ birthDate: '1994-03-14', interests: ['tech', 'science'] })
    expect(count('habits').total).toBe(3)
    expect(count('habit_marks').total).toBeGreaterThan(0)
    expect(count('tarot_draws').total + count('dice_rolls').total).toBe(0)
    expect(count('news_feedback').total).toBe(0)
  })

  it('повторный и одновременный вход открывают тот же аккаунт', async () => {
    const [first, second] = await Promise.all([signIn(), signIn()])
    expect(first).not.toBe(second)
    expect(findUser(first)).toBe(findUser(second))
    expect(count('users').total).toBe(1)
  })

  it('закрыт, когда DEMO_LOGIN не включён', async () => {
    vi.stubEnv('DEMO_LOGIN', 'false')
    const response = await login(request('POST', { body: { today: TODAY } }))
    expect(response.status).toBe(403)
    expect(count('users').total).toBe(0)
  })

  it('cookie недоступна скриптам, в базе нет самого токена', async () => {
    const response = await login(request('POST', { body: { today: TODAY } }))
    expect(response.headers.get('set-cookie')).toMatch(/HttpOnly/i)
    const token = response.cookies.get('session')?.value
    const row = getDatabase().prepare('SELECT token_hash FROM sessions').get()
    expect(JSON.stringify(row)).not.toContain(token)
  })

  it('после выхода старый токен не действует', async () => {
    const token = await signIn()
    await logout(request('POST', { token }))
    expect((await getState(request('GET', { token }))).status).toBe(401)
  })

  it('сессия истекает через 30 дней', async () => {
    const token = await signIn()
    vi.setSystemTime(Date.now() + SESSION_LIFETIME_MS)
    expect((await getState(request('GET', { token }))).status).toBe(401)
  })
})

describe('профиль', () => {
  it('сохраняется и остаётся после выхода и нового входа', async () => {
    const token = await signIn()
    expect((await putProfile(request('PUT', { token, body: PROFILE }))).status).toBe(200)
    await logout(request('POST', { token }))
    const saved = await readProfile(await signIn())
    expect({ ...saved, interests: new Set(saved.interests) }).toEqual({
      ...PROFILE,
      interests: new Set(PROFILE.interests),
    })
  })

  it.each([
    ['несуществующая дата', { ...PROFILE, birthDate: '2001-02-29' }, 'birthDate'],
    ['дата из будущего', { ...PROFILE, birthDate: '2027-01-01' }, 'birthDate'],
    ['старше 120 лет', { ...PROFILE, birthDate: '1900-01-01' }, 'birthDate'],
    ['неизвестная тема', { ...PROFILE, interests: ['cooking'] }, 'interests.0'],
    ['повтор темы', { ...PROFILE, interests: ['tech', 'tech'] }, 'interests'],
  ])('отклоняет: %s', async (_, body, field) => {
    const token = await signIn()
    const before = await readProfile(token)
    const response = await putProfile(request('PUT', { token, body }))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toMatchObject({ code: 'validation', field })
    expect(await readProfile(token)).toEqual(before)
  })

  it('пустое тело запроса даёт 400, а не 500', async () => {
    const token = await signIn()
    expect((await putProfile(request('PUT', { token }))).status).toBe(400)
  })
})

describe('доступ', () => {
  it('без сессии данные закрыты', async () => {
    const responses = await Promise.all([
      getState(request()),
      putProfile(request('PUT', { body: PROFILE })),
      clearData(request('DELETE')),
      getState(request('GET', { token: 'чужой'.length.toString() })),
    ])
    expect(responses.map(({ status }) => status)).toEqual([401, 401, 401, 401])
  })

  it('действия одного пользователя не затрагивают другого', async () => {
    const demo = await signIn()
    const otherToken = addOtherUser()
    await putProfile(request('PUT', { token: otherToken, body: PROFILE }))
    expect(await readProfile(demo)).toMatchObject({ birthDate: '1994-03-14' })
    await clearData(request('DELETE', { token: otherToken }))
    expect(await readProfile(otherToken)).toBeNull()
    expect(await readProfile(demo)).not.toBeNull()
    expect(count('habits').total).toBe(3)
  })
})

it('очистка удаляет данные, но не аккаунт, и вход их не возвращает', async () => {
  const token = await signIn()
  expect((await clearData(request('DELETE', { token }))).status).toBe(204)
  expect(count('habits').total + count('habit_marks').total).toBe(0)
  expect(await readProfile(await signIn())).toBeNull()
})
