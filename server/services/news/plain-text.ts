const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  laquo: '«',
  raquo: '»',
  ldquo: '“',
  rdquo: '”',
  bdquo: '„',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  deg: '°',
}

const TAG = /<[a-z/!][^>]*>/gi
const HIDDEN_CONTENT = /<(script|style)\b[\s\S]*?<\/\1\s*>/gi

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]+);/gi, (entity, code: string) => {
    if (!code.startsWith('#')) return NAMED_ENTITIES[code.toLowerCase()] ?? entity
    const number = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1))
    return number <= 0x10ffff ? String.fromCodePoint(number) : entity
  })
}

/** Вне CDATA разметка приходит закодированной: &lt;p&gt;. Возвращаем ей вид тегов. */
export function toMarkup(html: string): string {
  return html.search(TAG) === -1 ? decodeEntities(html) : html
}

export function toPlainText(html: string): string {
  return decodeEntities(toMarkup(html).replace(HIDDEN_CONTENT, ' ').replace(TAG, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxLength).replace(/[\s,.:;–—-]+$/, '')}…`
}
