import type { Topic } from '@/common/constants'

export type TopicPoints = Partial<Record<Topic, number>>

export interface FeedSource {
  id: string
  name: string
  url: string
  /** Чему посвящено издание. Нет у тех, кто пишет обо всём. */
  topics?: TopicPoints
  /** Рубрика в нижнем регистре и баллы её тем. Незнакомая рубрика ничего не добавляет. */
  rubrics?: Record<string, TopicPoints>
}

/** Рубрика точно называет тему. */
const EXACT = 6
/** В рубрику или издание попадает и другое: слово в заголовке сильнее. */
const GENERAL = 2
/** Одного этого для темы мало. */
const HINT = 1

export const SOURCES: readonly FeedSource[] = [
  {
    id: 'lenta',
    name: 'Lenta.ru',
    url: 'https://lenta.ru/rss/news',
    rubrics: {
      мир: { politics: GENERAL },
      'бывший ссср': { politics: GENERAL },
      экономика: { economy: EXACT },
      недвижимость: { economy: GENERAL },
      спорт: { sport: EXACT },
      'наука и техника': { science: GENERAL, tech: GENERAL },
      'силовые структуры': { society: EXACT },
      россия: { society: HINT },
      культура: { society: GENERAL, cinema: HINT },
      'интернет и сми': { society: GENERAL, tech: HINT },
      авто: { society: GENERAL },
      'среда обитания': { society: GENERAL },
      'забота о себе': { society: GENERAL },
      'из жизни': { society: GENERAL },
      'моя страна': { society: GENERAL },
      путешествия: { society: GENERAL },
      ценности: { society: GENERAL },
    },
  },
  {
    id: 'kommersant',
    name: 'Коммерсантъ',
    url: 'https://www.kommersant.ru/RSS/news.xml',
    rubrics: {
      мир: { politics: GENERAL },
      власть: { politics: GENERAL },
      индустрии: { economy: GENERAL },
      экономика: { economy: EXACT },
      экономики: { economy: EXACT },
      потребление: { economy: GENERAL },
      'медиа и телеком': { tech: GENERAL },
      спорт: { sport: EXACT },
      происшествия: { society: EXACT },
      жизнь: { society: GENERAL },
      культура: { society: GENERAL, cinema: HINT },
    },
  },
  {
    id: 'rbc',
    name: 'РБК',
    url: 'https://rssexport.rbc.ru/rbcnews/news/30/full.rss',
    rubrics: {
      политика: { politics: EXACT },
      финансы: { economy: EXACT },
      инвестиции: { economy: EXACT },
      экономика: { economy: EXACT },
      бизнес: { economy: GENERAL },
      общество: { society: GENERAL },
      спорт: { sport: EXACT },
      'технологии и медиа': { tech: EXACT },
    },
  },
  {
    id: 'nplus1',
    name: 'N+1',
    url: 'https://nplus1.ru/rss',
    topics: { science: GENERAL },
  },
  {
    id: 'habr',
    name: 'Хабр',
    url: 'https://habr.com/ru/rss/articles/?fl=ru',
    topics: { tech: GENERAL },
  },
  {
    id: '3dnews',
    name: '3DNews',
    url: 'https://3dnews.ru/news/rss/',
    topics: { tech: GENERAL },
    rubrics: {
      игры: { games: EXACT },
      'игровые консоли': { games: EXACT, tech: GENERAL },
      'на острие науки': { science: EXACT },
      'финансовые новости и аналитика': { economy: GENERAL },
    },
  },
  {
    id: 'championat',
    name: 'Чемпионат',
    url: 'https://www.championat.com/rss/news/',
    // Есть разделы об играх, кино и здоровье, поэтому само издание тему не решает.
    topics: { sport: HINT },
    rubrics: {
      футбол: { sport: EXACT },
      хоккей: { sport: EXACT },
      теннис: { sport: EXACT },
      баскетбол: { sport: EXACT },
      волейбол: { sport: EXACT },
      биатлон: { sport: EXACT },
      'лыжные гонки': { sport: EXACT },
      'фигурное катание': { sport: EXACT },
      'бокс/мма': { sport: EXACT },
      авто: { sport: EXACT },
      другие: { sport: EXACT },
      ставки: { sport: EXACT },
      'кино и сериалы': { cinema: EXACT },
      игры: { games: EXACT },
      киберспорт: { games: EXACT },
      lifestyle: { society: GENERAL },
      здоровье: { society: EXACT },
    },
  },
  {
    id: 'kinonews',
    name: 'КиноНьюс',
    url: 'https://www.kinonews.ru/rss/',
    topics: { cinema: GENERAL },
  },
  {
    id: 'stopgame',
    name: 'StopGame',
    url: 'https://stopgame.ru/rss/rss_news.xml',
    topics: { games: GENERAL },
  },
]
