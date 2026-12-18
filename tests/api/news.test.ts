import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '@/app/api/news/route'
import { newsSchema, type News } from '@/common/schemas'
import { getDatabase } from '@/server/database'
import { SOURCES } from '@/server/services/news/sources'
import { readFeed } from '@/tests/fixtures/read-feed'
import { request, setupDatabase, signIn } from './helpers'

const MINUTE = 60_000
const broken = new Set<string>()
const fetchMock = vi.fn<typeof fetch>((input) => {
  const source = SOURCES.find(({ url }) => url === input)
  if (!source) throw new Error(`Неизвестный адрес: ${String(input)}`)
  return broken.has(source.id)
    ? Promise.reject(new DOMException('Нет ответа', 'TimeoutError'))
    : Promise.resolve(new Response(readFeed(source.id)))
})
const breakAll = () => SOURCES.forEach(({ id }) => broken.add(id))
const wait = (ms: number) => vi.setSystemTime(Date.now() + ms)
const statusOf = (news: News, id: string) => news.sources.find((item) => item.id === id)?.status

setupDatabase()

let token: string
beforeEach(async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('newsRefresh', undefined)
  fetchMock.mockClear()
  broken.clear()
  token = await signIn()
  return () => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  }
})

const get = () => GET(request('GET', { token }))
const readNews = async () => newsSchema.parse(await (await get()).json())

it('без сессии новости не отдаются и ленты не запрашиваются', async () => {
  expect((await GET(request())).status).toBe(401)
  expect(fetchMock).not.toHaveBeenCalled()
})

it('собирает все ленты по убыванию времени', async () => {
  const { items, sources } = await readNews()
  expect(sources).toHaveLength(SOURCES.length)
  expect(sources.every(({ status }) => status === 'ok')).toBe(true)
  const times = items.map(({ publishedAt }) => publishedAt)
  expect(times).toEqual([...times].sort().reverse())
})

describe('кэш', () => {
  it('15 минут лента не запрашивается снова, потом обновляется', async () => {
    await readNews()
    wait(14 * MINUTE)
    await readNews()
    expect(fetchMock).toHaveBeenCalledTimes(SOURCES.length)
    wait(MINUTE)
    await readNews()
    expect(fetchMock).toHaveBeenCalledTimes(SOURCES.length * 2)
  })

  it('одновременные запросы ждут одну загрузку', async () => {
    await Promise.all([readNews(), readNews(), readNews()])
    expect(fetchMock).toHaveBeenCalledTimes(SOURCES.length)
  })

  it('испорченная копия загружается заново', async () => {
    await readNews()
    getDatabase().prepare("UPDATE feed_cache SET items_json = '[{}]'").run()
    expect((await readNews()).items.length).toBeGreaterThan(0)
  })
})

describe('сбои', () => {
  it('одна лента не отвечает: остальные работают, повтор не чаще раза в минуту', async () => {
    broken.add('lenta')
    const news = await readNews()
    expect(statusOf(news, 'lenta')).toBe('error')
    expect(statusOf(news, 'habr')).toBe('ok')
    expect(news.items.some(({ sourceId }) => sourceId === 'lenta')).toBe(false)

    broken.clear()
    expect(statusOf(await readNews(), 'lenta')).toBe('error')
    wait(MINUTE)
    expect(statusOf(await readNews(), 'lenta')).toBe('ok')
    expect(fetchMock).toHaveBeenCalledTimes(SOURCES.length + 1)
  })

  it('упавшая лента показывает копию с её временем, но не старше суток', async () => {
    const fetchedAt = new Date().toISOString()
    await readNews()
    breakAll()
    wait(20 * MINUTE)
    const news = await readNews()
    expect(news.sources[0]).toMatchObject({ status: 'stale', fetchedAt })
    expect(news.items.length).toBeGreaterThan(0)
    wait(24 * 60 * MINUTE)
    expect((await get()).status).toBe(502)
  })

  it('не отвечает ничего: понятная ошибка без выдуманных новостей', async () => {
    breakAll()
    const response = await get()
    expect(response.status).toBe(502)
    expect(await response.json()).toMatchObject({
      error: { code: 'unavailable', message: expect.stringMatching(/Ни один источник/) },
    })
  })
})

it('одинаковый заголовок в двух лентах показан один раз', async () => {
  fetchMock.mockImplementation((input) => {
    const { id } = SOURCES.find(({ url }) => url === input) ?? { id: '' }
    return Promise.resolve(
      new Response(readFeed('nplus1').replaceAll('nplus1/1', id).replace('nplus1', 'общая')),
    )
  })
  expect((await readNews()).items).toHaveLength(1)
})
