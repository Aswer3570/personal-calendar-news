import { createServer } from 'node:http'
import { readFeed } from '../fixtures/read-feed.ts'

const BROKEN_SOURCE = 'stopgame'

createServer((request, response) => {
  const id = /^\/([\w-]+)\.xml$/.exec(request.url ?? '')?.[1]
  if (!id || id === BROKEN_SOURCE) {
    response.writeHead(request.url === '/' ? 200 : 500).end()
    return
  }
  response
    .writeHead(200, { 'Content-Type': 'application/rss+xml; charset=utf-8' })
    .end(readFeed(id))
}).listen(Number(process.env.PORT))
