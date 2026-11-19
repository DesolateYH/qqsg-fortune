import test from 'node:test'
import assert from 'node:assert/strict'
import { qimenChart, ganzhiIndex } from '../src/qimen.js'

test('干支序号：甲子=0、庚午=6、丙寅=2、丁酉=33', () => {
  assert.equal(ganzhiIndex('甲子'), 0)
  assert.equal(ganzhiIndex('庚午'), 6)
  assert.equal(ganzhiIndex('丙寅'), 2)
  assert.equal(ganzhiIndex('丁酉'), 33)
})

test('冬至日：阳遁中元 2 局', () => {
  const c = qimenChart(new Date('2026-12-22T12:00:00+08:00'), 6)
  assert.equal(c.jieqi, '冬至')
  assert.equal(c.yinyang, '阳遁')
  assert.equal(c.yuan, 1)          // 中元
  assert.equal(c.ju, 2)
})

test('夏至日：阴遁上元 9 局', () => {
  const c = qimenChart(new Date('2026-06-21T12:00:00+08:00'), 6)
  assert.equal(c.jieqi, '夏至')
  assert.equal(c.yinyang, '阴遁')
  assert.equal(c.yuan, 0)          // 上元
  assert.equal(c.ju, 9)
})

test('立冬日阴遁 6 局：值符、值使门、用神宫、应期手工验算', () => {
  const c = qimenChart(new Date('2026-11-19T19:30:00+08:00'), 6)
  assert.equal(c.jieqi, '立冬')
  assert.equal(c.yinyang, '阴遁')
  assert.equal(c.yuan, 0)
  assert.equal(c.ju, 6)
  assert.equal(c.hourGan, '庚')
  assert.equal(c.hourZhi, '戌')
  assert.equal(c.fuGong, 4)        // 庚落宫
  assert.equal(c.menGong, 3)       // 值使门落宫
  assert.equal(c.men, '伤门')
  assert.equal(c.gong, 7)          // 用神宫 = R%9+1
  assert.equal(c.direction, '正西')
  assert.equal(c.hours, 32)
  assert.equal(c.minute, 0)
})

test('奇门纯函数：同一 now 与 R 输出一致', () => {
  const now = new Date('2026-11-19T19:30:00+08:00')
  assert.deepEqual(qimenChart(now, 6), qimenChart(now, 6))
})
