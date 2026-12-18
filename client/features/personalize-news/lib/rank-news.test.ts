import { describe, expect, it } from 'vitest'
import type { NewsFeedback, NewsItem, Profile } from '@/common/schemas'
import { rankNews, type RankingContext } from './rank-news'

const NOW = Date.parse('2026-12-18T12:00:00Z')
const HOUR = 3_600_000
const PROFILE: Profile = {
  name: null,
  birthDate: '1994-03-14',
  interests: ['tech', 'science'],
  useAge: false,
}

let count = 0
const news = (changes: Partial<NewsItem> & { hoursAgo?: number } = {}): NewsItem => {
  const { hoursAgo = 3, ...item } = changes
  count += 1
  const id = String(count)
  return {
    id,
    title: `Образец ${id}`,
    summary: null,
    url: `https://example.com/${id}`,
    imageUrl: null,
    sourceId: `source-${id}`,
    sourceName: 'Источник',
    publishedAt: new Date(NOW - hoursAgo * HOUR).toISOString(),
    topics: ['society'],
    topicReason: { confidence: 'low', signals: [] },
    isSensitive: false,
    ...item,
  }
}
const mark = (changes: Partial<NewsFeedback>): NewsFeedback => ({
  articleId: `mark-${(count += 1)}`,
  sourceId: 'other',
  title: 'Образец',
  topics: ['society'],
  verdict: 'up',
  opened: false,
  ...changes,
})
const rank = (items: NewsItem[], context: Partial<RankingContext> = {}) =>
  rankNews(items, { profile: PROFILE, feedback: [], today: '2026-12-18', now: NOW, ...context })
const repeat = (times: number, changes: Partial<NewsFeedback>) =>
  Array.from({ length: times }, () => mark(changes))

describe('слагаемые', () => {
  it('пример из документации: отметка на статье Хабра опускает другую его статью', () => {
    const habr = news({ topics: ['tech'], sourceId: 'habr' })
    const nplus1 = news({ topics: ['science'], sourceId: 'nplus1' })
    expect(rank([habr, nplus1]).map(({ score }) => score)).toEqual([57, 57])

    const feedback = [mark({ topics: ['tech'], sourceId: 'habr', verdict: 'down' })]
    const result = rank([habr, nplus1], { feedback })
    expect(result.map(({ item, score, shift }) => [item.id, score, shift])).toEqual([
      [nplus1.id, 57, 1],
      [habr.id, 50, -1],
    ])
  })

  it.each([
    [0, 20],
    [12, 10],
    [24, 5],
    [24 * 30, 0],
    [-5, 20],
  ])('новость %i ч назад получает за свежесть %i', (hoursAgo, points) => {
    expect(rank([news({ hoursAgo })])[0]?.parts.freshness).toBe(points)
  })

  it('отметки ограничены: интерес остаётся сильнее поведения', () => {
    const item = news({ topics: ['tech'], sourceId: 'habr' })
    const down = rank([item], {
      feedback: repeat(20, { topics: ['tech'], sourceId: 'habr', verdict: 'down' }),
    })[0]
    expect(down?.parts).toMatchObject({ interest: 40, topicFeedback: -25, sourceFeedback: -10 })
    const up = rank([item], {
      feedback: repeat(20, { topics: ['tech'], sourceId: 'habr', opened: true }),
    })[0]
    expect(up?.parts).toMatchObject({ topicFeedback: 25, sourceFeedback: 10 })
  })

  it('открытие статьи даёт 1 балл теме и ничего источнику', () => {
    const feedback = [mark({ sourceId: 'lenta', verdict: 'none', opened: true })]
    expect(rank([news({ sourceId: 'lenta' })], { feedback })[0]?.parts).toMatchObject({
      topicFeedback: 1,
      sourceFeedback: 0,
    })
  })

  it('из нескольких тем берётся лучшая, темы не складываются', () => {
    const item = news({ topics: ['society', 'science', 'tech'] })
    const feedback = [mark({ topics: ['tech'] })]
    expect(rank([item], { feedback })[0]).toMatchObject({
      topic: 'tech',
      parts: { interest: 40, topicFeedback: 5 },
    })
  })

  it('без темы нет баллов за интерес, отметки по темам и возраст, но новость остаётся', () => {
    const feedback = [mark({ topics: ['society'] }), mark({ topics: [], sourceId: 'lenta' })]
    const profile = { ...PROFILE, useAge: true, interests: ['society' as const] }
    const item = news({ topics: [], sourceId: 'lenta' })
    expect(rank([item], { feedback, profile })[0]).toMatchObject({
      topic: null,
      parts: { interest: 0, topicFeedback: 0, sourceFeedback: 2, age: 0 },
    })
  })

  it('возраст добавляет 5 баллов своей группе и выключается', () => {
    const item = news({ topics: ['economy'] })
    const age = (changes: Partial<Profile>) =>
      rank([item], { profile: { ...PROFILE, useAge: true, ...changes } })[0]?.parts.age
    expect(age({})).toBe(5)
    expect(age({ birthDate: '2005-01-01' })).toBe(0)
    expect(age({ useAge: false })).toBe(0)
  })

  it('оценка всегда равна сумме слагаемых', () => {
    const feedback = [...repeat(3, { topics: ['sport'] }), mark({ verdict: 'down' })]
    const items = [1, 5, 9, 30].map((hoursAgo) => news({ hoursAgo, topics: ['sport', 'tech'] }))
    for (const { parts, score } of rank(items, { feedback })) {
      expect(Object.values(parts).reduce((sum, value) => sum + value)).toBe(score)
    }
  })
})

describe('список', () => {
  it('смена интересов меняет порядок', () => {
    const sport = news({ topics: ['sport'] })
    const tech = news({ topics: ['tech'] })
    const first = (interests: Profile['interests']) =>
      rank([sport, tech], { profile: { ...PROFILE, interests } })[0]?.item.id
    expect(first(['tech'])).toBe(tech.id)
    expect(first(['sport'])).toBe(sport.id)
  })

  it('«не интересно» скрывает новость, без отметок порядок прежний и сдвигов нет', () => {
    const items = [news(), news(), news()]
    const before = rank(items)
    const feedback = [mark({ articleId: items[1]?.id, verdict: 'down' })]
    expect(rank(items, { feedback }).map(({ item }) => item.id)).not.toContain(items[1]?.id)
    expect(rank(items)).toEqual(before)
    expect(before.every(({ shift }) => shift === 0)).toBe(true)
  })

  it('не больше двух подряд из одного источника, перестановка подписана', () => {
    const habr = [1, 2, 3, 4].map((hoursAgo) =>
      news({ hoursAgo, topics: ['tech'], sourceId: 'habr' }),
    )
    const lenta = news({ sourceId: 'lenta' })
    const result = rank([...habr, lenta])
    expect(result.map(({ item }) => item.sourceId)).toEqual([
      'habr',
      'habr',
      'lenta',
      'habr',
      'habr',
    ])
    expect(result.map(({ isPromoted }) => isPromoted)).toEqual([false, false, true, false, false])
    expect(rank(habr)).toHaveLength(4)
  })

  it('младше 18 не видят новости о насилии, даже если учёт возраста выключен', () => {
    const items = [news({ isSensitive: true }), news()]
    expect(rank(items, { profile: { ...PROFILE, birthDate: '2008-12-19' } })).toHaveLength(1)
    expect(rank(items, { profile: { ...PROFILE, birthDate: '2008-12-18' } })).toHaveLength(2)
  })

  it('без профиля новости идут по свежести, пустой список остаётся пустым', () => {
    const old = news({ hoursAgo: 20, topics: ['tech'] })
    const fresh = news({ hoursAgo: 1 })
    expect(rank([old, fresh], { profile: null }).map(({ item }) => item.id)).toEqual([
      fresh.id,
      old.id,
    ])
    expect(rank([])).toEqual([])
  })
})
