import test from 'node:test'
import assert from 'node:assert/strict'
import { startServer } from '../src/server.js'

test('POST /api/divine 正常返回 time 与 location', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: '123', method: 'meihua', place: 'qishan' }),
    })
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.match(body.time, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
    assert.match(body.location, /^岐山·/)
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
      body: JSON.stringify({ roleId: '', method: 'meihua', place: 'qishan' }),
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
