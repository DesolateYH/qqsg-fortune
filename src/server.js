import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { divine } from './divine.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const INDEX = path.resolve(HERE, '../public/index.html')

function send(res, status, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

export function startServer(port = 8765) {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/api/divine') {
      let raw = ''
      let bytes = 0
      for await (const chunk of req) {
        bytes += chunk.length
        if (bytes > 4096) return send(res, 400, { error: '请求体过大' })
        raw += chunk
      }
      try {
        const input = JSON.parse(raw)
        send(res, 200, divine(input))
      } catch (err) {
        send(res, 400, { error: err instanceof SyntaxError ? 'JSON 格式错误' : err.message })
      }
      return
    }
    if (req.method === 'GET' && (req.url === '/' || req.url === '')) {
      try {
        const html = await fs.readFile(INDEX)
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(html)
      } catch {
        res.writeHead(404); res.end('not found')
      }
      return
    }
    res.writeHead(404); res.end('not found')
  })
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 8765
  startServer(port).then(() => console.log(`qqsg-fortune listening on 127.0.0.1:${port}`))
}
