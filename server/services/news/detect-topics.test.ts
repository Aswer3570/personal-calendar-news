import { describe, expect, it } from 'vitest'
import { readLabeled } from '@/tests/fixtures/news/read-labeled'
import { detectTopics, type TopicInput } from './detect-topics'
import { SOURCES, type FeedSource } from './sources'

const UNKNOWN: FeedSource = { id: 'new', name: 'Новое издание', url: 'https://example.com/rss' }

function detect(sourceId: string, input: Partial<TopicInput>) {
  const source = SOURCES.find(({ id }) => id === sourceId) ?? UNKNOWN
  return detectTopics(source, { title: '', description: '', rubrics: [], ...input })
}

describe('издание и рубрика', () => {
  it('трейлер фильма на «Чемпионате» это кино, даже без рубрики', () => {
    const title = 'Вышел трейлер фильма «Мстители: Доктор Дум»'
    expect(detect('championat', { title }).topics).toEqual(['cinema'])
    const result = detect('championat', { title, rubrics: ['Чемп.Play', 'Кино и сериалы'] })
    expect(result).toMatchObject({ topics: ['cinema'], confidence: 'high' })
    expect(result.signals).toEqual([
      { topic: 'cinema', kind: 'rubric', text: 'Кино и сериалы' },
      { topic: 'cinema', kind: 'word', text: 'фильма' },
      { topic: 'cinema', kind: 'word', text: 'трейлер' },
    ])
  })

  it('название издания само тему не определяет', () => {
    expect(detect('championat', { title: 'Названа дата выхода новинки' }).topics).toEqual([])
    const title = 'Читатели «Чемпионата» выбрали лучший подарок'
    expect(detect('new', { title }).topics).toEqual(['sport'])
    expect(detect('championat', { title }).topics).toEqual([])
  })

  it('узкое издание решает, только если нет признаков другой темы', () => {
    expect(detect('stopgame', { title: 'Until Dawn 2 ушла на золото' })).toMatchObject({
      topics: ['games'],
      confidence: 'low',
      signals: [{ kind: 'source', text: 'StopGame' }],
    })
    expect(detect('3dnews', { title: 'Ученые разработали новую ткань' }).topics).toEqual([
      'science',
    ])
  })

  it('слово в заголовке сильнее общей рубрики, но слабее точной', () => {
    const title = 'Titan Quest II выйдет из раннего доступа'
    expect(detect('lenta', { title, rubrics: ['Наука и техника'] }).topics).toEqual(['games'])
    expect(detect('lenta', { title, rubrics: ['Спорт'] }).topics).toEqual(['sport'])
  })

  it('незнакомые издание и рубрика не мешают словам', () => {
    expect(
      detect('new', { title: 'Футбольный матч завершился вничью', rubrics: ['Разное'] }).topics,
    ).toEqual(['sport'])
  })
})

describe('слова', () => {
  it.each([
    ['цена не делает новость экономической', 'Блогер прогулялся с сумкой за полмиллиона рублей'],
    ['трейлер бывает и у игры, и у фильма', 'Показан новый трейлер'],
    ['футболка не футбол', 'Названа самая удобная футболка'],
    ['признаков нет', 'Образец: в городе открыли парк'],
    ['пустой заголовок', ''],
  ])('%s', (_, title) => {
    expect(detect('new', { title })).toMatchObject({ topics: [], signals: [] })
  })

  it('несколько слабых признаков вместе решают', () => {
    expect(detect('new', { title: 'Продажи компании выросли' }).topics).toEqual(['economy'])
  })

  it('место слова важно: заголовок, первое предложение, остальной текст', () => {
    const score = (input: Partial<TopicInput>) => detect('new', input).score
    const title = score({ title: 'Новый фильм' })
    const lead = score({ description: 'Новый фильм. Подробности позже.' })
    const rest = score({ description: 'Подробности позже. Новый фильм.' })
    expect(title).toBeGreaterThan(lead)
    expect(lead).toBeGreaterThan(rest)
  })

  it('хвост длинного описания считается одним признаком', () => {
    const description = 'Почему пейджер жив. Он попал в фильм, сериал, кинотеатр и аниме.'
    expect(detect('habr', { description }).topics).toEqual(['tech'])
  })

  it('исключения разрешают спор: президента играют в кино', () => {
    const title = 'Актер сыграет президента США'
    const { topics, allSignals } = detect('kinonews', { title })
    expect(topics).toEqual(['cinema'])
    expect(allSignals).toContainEqual({
      topic: 'politics',
      kind: 'word',
      text: 'сыграет',
      points: -2,
    })
  })

  it('регистр и буква ё не важны', () => {
    expect(detect('new', { title: 'УЧЁНЫЕ нашли окаменелость' }).topics).toEqual(['science'])
  })
})

it('при близких баллах тем две, издание вторую не добавляет', () => {
  const title = 'Режиссер экранизирует геймплей с PlayStation'
  expect(detect('new', { title: 'Снимут сериал по мотивам видеоигры' }).topics).toEqual(['games'])
  expect(detect('lenta', { rubrics: ['Наука и техника'] }).topics).toEqual(['tech', 'science'])
  expect(detect('new', { title }).topics.length).toBeLessThanOrEqual(2)
  expect(detect('kinonews', { title: 'Открыт набор', rubrics: [] }).topics).toEqual(['cinema'])
})

it.each(['tuning', 'holdout'] as const)('размеченные новости, набор %s', (set) => {
  const news = readLabeled().filter((item) => item.set === set)
  const mistakes = news.filter(({ sourceId, expected, ...input }) => {
    const { topics } = detect(sourceId, input)
    return topics.length === 0 || topics.some((topic) => !expected.includes(topic))
  })
  // Словари не понимают смысла, поэтому немного ошибок допускаем. Старый способ давал 4–5%.
  expect(mistakes.length / news.length, mistakes.map(({ title }) => title).join('\n')).toBeLessThan(
    0.025,
  )
})
