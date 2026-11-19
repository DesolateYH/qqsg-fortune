import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { startServer } from '../src/server.js'

test('POST /api/divine 正常返回 time 与 location', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: '123', method: 'meihua', place: 'qishan', birthYear: 1990 }),
    })
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.match(body.time, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
    assert.match(body.location, /^(正北|西南|正东|东南|中宫|西北|正西|东北|正南)$/)
    assert.equal(body.place, '岐山')
    assert.ok(body.reading && body.reading.title)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('POST /api/divine 非法参数返回 400', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: '', method: 'meihua', place: 'qishan', birthYear: 1990 }),
    })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /角色 id/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('POST /api/divine 多字节请求体超 4096 字节返回 400', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    // 2000 个字符但 6000+ 字节：字符数未超 4096，字节数已超
    const body = JSON.stringify({ roleId: '中'.repeat(2000), method: 'meihua', place: 'qishan' })
    assert.ok(Buffer.byteLength(body) > 4096)
    assert.ok(body.length < 4096)
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /过大/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('POST /api/divine JSON 格式错误返回 400', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not json',
    })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /JSON 格式错误/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('未知路径返回 404', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/nope`)
    assert.equal(res.status, 404)
    assert.match(res.headers.get('content-type'), /text\/plain/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('客户端中途断开上传不会使服务崩溃', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    await new Promise(resolve => {
      const socket = net.createConnection({ host: '127.0.0.1', port }, () => {
        // 声明 1000 字节请求体却只发一小段，随后直接断开，触发服务端读取流异常
        socket.write(
          'POST /api/divine HTTP/1.1\r\n' +
          `Host: 127.0.0.1:${port}\r\n` +
          'Content-Type: application/json\r\n' +
          'Content-Length: 1000\r\n' +
          '\r\n' +
          '{"roleId":"'
        )
        setTimeout(() => socket.destroy(), 20)
      })
      socket.on('error', () => {}) // 客户端主动断开，忽略连接复位
      socket.on('close', resolve)
    })
    // 留时间让服务端的异常兜底逻辑走完；若未兜底会变成未处理 rejection 终止进程
    await new Promise(resolve => setTimeout(resolve, 50))
    const res = await fetch(`http://127.0.0.1:${port}/`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), /开包算命/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('GET / 返回页面 HTML', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), /开包算命/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})
