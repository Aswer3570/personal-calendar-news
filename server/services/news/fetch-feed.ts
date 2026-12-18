import type { NewsItem } from '@/common/schemas'
import { parseFeed } from './parse-feed'
import type { FeedSource } from './sources'

const TIMEOUT_MS = 6000
const MAX_BYTES = 5 * 1024 * 1024

async function readLimited(response: Response): Promise<Uint8Array> {
  const reader = response.body?.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > MAX_BYTES) {
      await reader.cancel()
      throw new Error('Лента слишком большая')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

function decode(bytes: Uint8Array, contentType: string | null): string {
  const declaration = new TextDecoder('latin1').decode(bytes.subarray(0, 200))
  const charset =
    /charset=["']?([\w-]+)/i.exec(contentType ?? '')?.[1] ??
    /encoding=["']([\w-]+)/i.exec(declaration)?.[1] ??
    'utf-8'
  return new TextDecoder(charset).decode(bytes)
}

function getUrl(source: FeedSource): string {
  // Сквозные тесты подменяют ленты своим сервером, чтобы не ходить в интернет.
  const testServer = process.env.TEST_FEEDS_URL
  return testServer ? `${testServer}/${source.id}.xml` : source.url
}

export async function fetchFeed(source: FeedSource, now: Date): Promise<NewsItem[]> {
  const response = await fetch(getUrl(source), {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RSS reader)' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Код ответа ${response.status}`)
  const bytes = await readLimited(response)
  return parseFeed(decode(bytes, response.headers.get('content-type')), source, now)
}
