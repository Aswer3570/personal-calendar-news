import { describe, expect, it } from 'vitest'
import { POST as postDice } from '@/app/api/dice/route'
import { GET as getState } from '@/app/api/state/route'
import { POST as postTarot } from '@/app/api/tarot/route'
import { DICE_HISTORY_LENGTH, DICE_SIDES, TAROT_CARD_COUNT } from '@/common/constants'
import type { UserState } from '@/common/schemas'
import { findUser } from '@/server/auth'
import { rollDice } from '@/server/services/dice'
import { drawCard } from '@/server/services/tarot'
import { TODAY, addOtherUser, request, setupDatabase, signIn } from './helpers'

const readState = async (token: string): Promise<UserState> =>
  (await getState(request('GET', { token }))).json()
const userOf = (token: string) => findUser(token) ?? 0
const draw = (token: string, day: string) => postTarot(request('POST', { token, body: { day } }))
const roll = (token: string, day: string) => postDice(request('POST', { token, body: { day } }))

setupDatabase()

describe('карта Таро', () => {
  it('до нажатия карты нет, повтор и одновременные запросы возвращают первую', async () => {
    const token = await signIn()
    expect((await readState(token)).tarot).toEqual([])
    const responses = await Promise.all([draw(token, TODAY), draw(token, TODAY)])
    const [first, second] = await Promise.all(responses.map((response) => response.json()))
    expect(second).toEqual(first)
    expect((await readState(token)).tarot).toEqual([first])
  })

  it('повторная попытка не меняет карту, даже если выпала бы другая', async () => {
    const user = userOf(await signIn())
    const first = drawCard(user, TODAY, () => 0)
    expect(first).toEqual({ day: TODAY, cardId: 0, reversed: false })
    expect(drawCard(user, TODAY, (max) => max - 1)).toEqual(first)
    expect(drawCard(user, '2026-12-19', (max) => max - 1)).toEqual({
      day: '2026-12-19',
      cardId: TAROT_CARD_COUNT - 1,
      reversed: true,
    })
  })
})

describe('кубик', () => {
  it('даёт числа от 1 до 6 и хранит последние 10 бросков каждого дня', async () => {
    const token = await signIn()
    const user = userOf(token)
    expect(rollDice(user, '2026-12-01', () => 0).value).toBe(1)
    for (let index = 0; index < DICE_HISTORY_LENGTH + 2; index += 1) {
      rollDice(user, TODAY, () => index % DICE_SIDES)
    }
    const { dice } = await readState(token)
    const values = (day: string) =>
      dice.filter((item) => item.day === day).map((item) => item.value)
    expect(values(TODAY)).toEqual([3, 4, 5, 6, 1, 2, 3, 4, 5, 6])
    expect(values('2026-12-01')).toEqual([1])
  })

  it('каждый запрос это новый бросок', async () => {
    const token = await signIn()
    expect((await roll(token, TODAY)).status).toBe(201)
    await roll(token, TODAY)
    expect((await readState(token)).dice).toHaveLength(2)
  })
})

it('неверный день и отсутствие сессии отклоняются', async () => {
  const token = await signIn()
  for (const post of [postTarot, postDice]) {
    expect((await post(request('POST', { token, body: { day: '2026-02-30' } }))).status).toBe(400)
    expect((await post(request('POST', { body: { day: TODAY } }))).status).toBe(401)
  }
})

it('карта и броски видны только владельцу', async () => {
  const owner = await signIn()
  await draw(owner, TODAY)
  await roll(owner, TODAY)
  expect(await readState(addOtherUser())).toMatchObject({ tarot: [], dice: [] })
})
