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

function notFound(res) {
  const body = 'not found'
  res.writeHead(404, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

export function startServer(port = 8765, host = '127.0.0.1') {
  const server = http.createServer(async (req, res) => {
    try {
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
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Length': Buffer.byteLength(html),
          })
          res.end(html)
        } catch {
          notFound(res)
        }
        return
      }
      notFound(res)
    } catch (err) {
      // 客户端中途断开等异常会让 async 处理器产生未处理的 rejection，必须在此兜底
      console.error('request failed:', err)
      if (res.destroyed || res.writableEnded) return
      if (!res.headersSent) send(res, 500, { error: '服务器内部错误' })
      else res.destroy()
    }
  })
  return new Promise(resolve => server.listen(port, host, () => resolve(server)))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 8765
  const host = process.env.HOST || '127.0.0.1'
  startServer(port, host).then(() => console.log(`qqsg-fortune listening on ${host}:${port}`))
}
