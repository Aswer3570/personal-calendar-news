import { expect, it } from 'vitest'
import type { NewsItem } from '@/common/schemas'
import { describeTopics } from './describe-topics'

const ITEM: NewsItem = {
  id: 'a',
  title: 'Образец',
  summary: null,
  url: 'https://example.com/a',
  imageUrl: null,
  sourceId: 'championat',
  sourceName: 'Чемпионат',
  publishedAt: '2026-12-18T09:00:00.000Z',
  topics: ['cinema'],
  topicReason: {
    confidence: 'high',
    signals: [
      { topic: 'cinema', kind: 'rubric', text: 'Кино и сериалы' },
      { topic: 'cinema', kind: 'word', text: 'фильм' },
    ],
  },
  isSensitive: false,
}

it('называет тему, признаки и уверенность', () => {
  expect(describeTopics(ITEM)).toBe(
    'Тема: кино. Признаки: рубрика «Кино и сериалы», слово «фильм». Уверенность высокая.',
  )
})

it('признак двух тем сразу не повторяется', () => {
  const signals = (['science', 'tech'] as const).map((topic) => ({
    topic,
    kind: 'rubric' as const,
    text: 'Наука и техника',
  }))
  expect(
    describeTopics({
      ...ITEM,
      topics: ['science', 'tech'],
      topicReason: { confidence: 'low', signals },
    }),
  ).toBe('Темы: наука, технологии. Признаки: рубрика «Наука и техника». Уверенность низкая.')
})

it('без темы говорит об этом прямо', () => {
  const topicReason = { confidence: 'low' as const, signals: [] }
  expect(describeTopics({ ...ITEM, topics: [], topicReason })).toMatch(/Тема не определена/)
})
