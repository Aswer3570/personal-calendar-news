import { expect, it } from 'vitest'
import { readFeed } from '@/tests/fixtures/read-feed'
import { MAX_ITEMS_PER_FEED, parseFeed } from './parse-feed'
import { SOURCES, type FeedSource } from './sources'

const NOW = new Date('2026-12-18T12:00:00Z')

function parse(id: string, xml = readFeed(id)) {
  const source = SOURCES.find((item) => item.id === id) as FeedSource
  return parseFeed(xml, source, NOW)
}

it('берёт из записи ссылку без меток, картинку и время', () => {
  expect(parse('lenta')[0]).toMatchObject({
    title: 'Образец: космический телескоп прислал снимки',
    summary: null,
    url: 'https://example.com/lenta/1?id=7',
    imageUrl: 'https://example.com/1.jpg',
    sourceName: 'Lenta.ru',
    publishedAt: '2026-12-18T08:00:00.000Z',
  })
})

it('передаёт в определение темы заголовок, описание и рубрики', () => {
  expect(parse('lenta').map(({ topics }) => topics)).toEqual([['science'], ['sport'], []])
  expect(parse('3dnews').map(({ topics }) => topics)).toEqual([['games'], ['tech']])
  expect(parse('3dnews')[0]?.topicReason.signals[0]).toEqual({
    topic: 'games',
    kind: 'rubric',
    text: 'игры',
  })
})

it('превращает разметку в простой текст', () => {
  expect(parse('3dnews')[0]?.summary).toBe('Первый абзац. Второй «абзац».')
})

it('обезвреживает HTML и опасные ссылки, запись без даты пропускает', () => {
  const items = parse('habr')
  expect(items.map(({ title }) => title)).toEqual([
    'Образец: дата из будущего',
    'Образец: безопасный заголовок',
  ])
  expect(items[0]).toMatchObject({ publishedAt: NOW.toISOString(), imageUrl: null })
  expect(items[1]).toMatchObject({
    summary: 'Цены: 2 < 3',
    imageUrl: 'https://example.com/habr.png',
  })
})

it('оставляет только самые свежие записи длинной ленты', () => {
  const items = Array.from(
    { length: MAX_ITEMS_PER_FEED + 5 },
    (_, index) => `<item><title>Запись ${index}</title><link>https://example.com/${index}</link>
      <pubDate>${new Date(index * 60_000).toUTCString()}</pubDate></item>`,
  )
  const result = parse('lenta', `<rss><channel>${items.join('')}</channel></rss>`)
  expect(result).toHaveLength(MAX_ITEMS_PER_FEED)
  expect(result[0]?.title).toBe(`Запись ${MAX_ITEMS_PER_FEED + 4}`)
})

it.each([
  ['не XML', 'Сайт на обслуживании'],
  ['HTML вместо ленты', '<html><body>Ошибка</body></html>'],
  ['оборванный файл', readFeed('lenta').slice(0, 60)],
  ['пустая лента', '<rss><channel><title>Пусто</title></channel></rss>'],
])('отклоняет: %s', (_, xml) => {
  expect(() => parse('lenta', xml)).toThrow()
})

it.each([
  ['<title>В городе произошло убийство</title>', true],
  ['<title>Отчёт</title><category>Силовые структуры</category>', true],
  ['<title>Вышло обновление редактора</title>', false],
])('отмечает новости о насилии: %s', (content, expected) => {
  const [item] = parse(
    'lenta',
    `<rss><channel><item>${content}<link>https://example.com/1</link>
     <pubDate>Fri, 18 Dec 2026 11:00:00 +0300</pubDate></item></channel></rss>`,
  )
  expect(item?.isSensitive).toBe(expected)
})
