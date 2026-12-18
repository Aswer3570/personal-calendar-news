import { existsSync, readFileSync } from 'node:fs'

const path = (id: string) => new URL(`./feeds/${id}.xml`, import.meta.url)

/** Образец ленты по имени источника. Если отдельного файла нет, одна простая запись. */
export function readFeed(id: string): string {
  if (existsSync(path(id))) return readFileSync(path(id), 'utf8')
  return `<?xml version="1.0"?><rss><channel><item>
    <title>Образец: запись источника ${id}</title>
    <link>https://example.com/${id}/1</link>
    <pubDate>Fri, 18 Dec 2026 06:00:00 +0300</pubDate>
  </item></channel></rss>`
}
