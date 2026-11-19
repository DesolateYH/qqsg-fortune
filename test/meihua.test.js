import test from 'node:test'
import assert from 'node:assert/strict'
import { meihuaChart } from '../src/meihua.js'

const NOW = new Date('2026-11-19T19:30:00+08:00')

test('梅花起卦：固定时间与角色 id 手工验算', () => {
  const c = meihuaChart(NOW, 6)
  assert.equal(c.upper, '兑')
  assert.equal(c.lower, '巽')
  assert.equal(c.moving, 3)
  assert.equal(c.used, '巽')
  assert.equal(c.gong, 4)
  assert.equal(c.direction, '东南')
  assert.equal(c.U, 2)
  assert.equal(c.L, 5)
  assert.equal(c.A, 3)
  assert.equal(c.hours, 20)
  assert.equal(c.minute, 30)
})

test('动爻 4-6 时用卦取上卦', () => {
  for (let r = 0; r < 40; r++) {
    const c = meihuaChart(NOW, r)
    if (c.A >= 4) assert.equal(c.used, c.upper)
    else assert.equal(c.used, c.lower)
  }
})

test('梅花纯函数：同一 now 与 R 输出一致', () => {
  assert.deepEqual(meihuaChart(NOW, 6), meihuaChart(NOW, 6))
})
