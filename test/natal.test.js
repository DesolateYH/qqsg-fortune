import test from 'node:test'
import assert from 'node:assert/strict'
import { yearGanZhi, yearZhiNum, natalGong } from '../src/natal.js'
import { yiGong } from '../src/qimen.js'

test('年干支以 1984 甲子为锚', () => {
  assert.equal(yearGanZhi(1984), '甲子')
  assert.equal(yearGanZhi(1990), '庚午')
  assert.equal(yearGanZhi(2026), '丙午')
})

test('年支序数 子=1…亥=12', () => {
  assert.equal(yearZhiNum(1984), 1)   // 子
  assert.equal(yearZhiNum(1990), 7)   // 午
})

test('年命落宫按局盘推算（甲用遁干）', () => {
  // 1990 庚午 → 年干庚，阴遁 6 局：庚在六仪序 index2，落 4 宫（东南）
  const n = natalGong(1990, 6, '阴遁', yiGong)
  assert.equal(n.ganZhi, '庚午')
  assert.equal(n.gong, 4)
  assert.equal(n.direction, '东南')
  // 1984 甲子 → 年干甲遁戊
  const m = natalGong(1984, 6, '阴遁', yiGong)
  assert.equal(m.ganZhi, '甲子')
  assert.ok(m.gong >= 1 && m.gong <= 9)
})
