import { expect, it } from 'vitest'
import { TAROT_CARD_COUNT } from '@/common/constants'
import { TAROT_CARDS } from './cards'
import { CARD_SYMBOLS } from './symbols'

it('у каждой карты, которую может выдать сервер, есть текст и рисунок', () => {
  expect(TAROT_CARDS).toHaveLength(TAROT_CARD_COUNT)
  expect(CARD_SYMBOLS).toHaveLength(TAROT_CARD_COUNT)
  expect(new Set(TAROT_CARDS.map(({ name }) => name)).size).toBe(TAROT_CARD_COUNT)
})
