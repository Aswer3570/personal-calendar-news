// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { News, NewsItem, UserState } from '@/common/schemas'
import { SelectedDayProvider } from '@/client/features/select-day'
import { NewsFeed } from './NewsFeed'

const ITEM: NewsItem = {
  id: 'a',
  title: 'Образец новости',
  summary: null,
  url: 'https://example.com/a',
  imageUrl: null,
  sourceId: 'habr',
  sourceName: 'Хабр',
  publishedAt: '2026-12-18T09:00:00.000Z',
  topics: ['tech'],
  topicReason: { confidence: 'low', signals: [{ topic: 'tech', kind: 'source', text: 'Хабр' }] },
  isSensitive: false,
}
const STATE: UserState = {
  profile: { name: null, birthDate: '1994-03-14', interests: ['tech'], useAge: true },
  habits: [],
  tarot: [],
  dice: [],
  feedback: [],
}
const newsMock = vi.fn<() => Promise<Response>>()
const feedbackMock = vi.fn<(method: string) => Promise<Response>>()
const fetchMock = vi.fn<typeof fetch>((path, init) => {
  if (path === '/api/state') return Promise.resolve(Response.json(STATE))
  return path === '/api/news' ? newsMock() : feedbackMock(init?.method ?? 'GET')
})
const reply = (news: News) => newsMock.mockResolvedValueOnce(Response.json(news))

function renderFeed() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SelectedDayProvider today="2026-12-18">
        <NewsFeed />
      </SelectedDayProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  // В jsdom нет раскладки и анимаций.
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  cleanup()
  newsMock.mockReset()
  feedbackMock.mockReset()
  vi.unstubAllGlobals()
})

it('ошибка сменяется новостями после «Повторить»', async () => {
  newsMock.mockResolvedValueOnce(
    Response.json(
      { error: { code: 'unavailable', message: 'Ни один источник не отвечает' } },
      { status: 502 },
    ),
  )
  renderFeed()
  expect(screen.getAllByLabelText('Загружаем новости').length).toBeGreaterThan(0)
  expect((await screen.findByRole('alert')).textContent).toMatch(/Ни один источник не отвечает/)
  reply({ items: [ITEM], sources: [] })
  await userEvent.click(screen.getByRole('button', { name: 'Повторить' }))
  const link = await screen.findByRole('link', { name: 'Образец новости' })
  expect(link.getAttribute('href')).toBe(ITEM.url)
  expect(screen.queryByRole('alert')).toBeNull()
})

it('называет неответившие источники и сохранённые копии', async () => {
  reply({
    items: [ITEM],
    sources: [
      { id: 'habr', name: 'Хабр', status: 'ok', fetchedAt: ITEM.publishedAt },
      { id: 'lenta', name: 'Lenta.ru', status: 'error', fetchedAt: null },
      { id: 'rbc', name: 'РБК', status: 'stale', fetchedAt: ITEM.publishedAt },
    ],
  })
  renderFeed()
  const notice = (await screen.findByText(/Не отвечают/)).parentElement
  expect(notice?.textContent).toMatch(/Не отвечают: Lenta\.ru\./)
  expect(notice?.textContent).toMatch(/сохранённая копия: РБК от \d\d:\d\d/)
  expect(notice?.textContent).not.toMatch(/Хабр/)
})

it('пустой список объясняется словами', async () => {
  reply({ items: [], sources: [] })
  renderFeed()
  expect(await screen.findByText(/пока нет новостей/)).toBeTruthy()
})

it('объясняет место новости баллами, из которых складывается итог', async () => {
  reply({ items: [ITEM], sources: [] })
  renderFeed()
  expect(await screen.findByText('Ваш интерес: технологии')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Почему здесь' }))
  expect(screen.getByText(/Тема: технологии\. Признаки: издание «Хабр»/)).toBeTruthy()
  const points = screen.getAllByRole('definition').map(({ textContent }) => Number(textContent))
  const total = points.pop()
  expect(points).toHaveLength(5)
  expect(points.reduce((sum, value) => sum + value)).toBe(total)
})

it('«не интересно» скрывает новость сразу, при сбое она возвращается с сообщением', async () => {
  reply({ items: [ITEM, { ...ITEM, id: 'b', title: 'Другая новость' }], sources: [] })
  let fail = () => {}
  feedbackMock.mockReturnValue(new Promise((_, reject) => (fail = () => reject(new TypeError()))))
  renderFeed()
  const card = (await screen.findByRole('link', { name: ITEM.title })).closest('article')
  if (!card) throw new Error('Нет карточки')
  await userEvent.click(within(card).getByRole('button', { name: 'Не интересно' }))
  await waitFor(() => expect(screen.queryByRole('link', { name: ITEM.title })).toBeNull())
  expect(screen.getByRole('button', { name: 'Отменить' })).toBeTruthy()
  fail()
  expect((await screen.findByRole('alert')).textContent).toMatch(/Отметка не сохранилась/)
  expect(screen.getByRole('link', { name: ITEM.title })).toBeTruthy()
})
