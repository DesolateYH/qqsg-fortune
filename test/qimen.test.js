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
  assert.equal(c.hourGan, '甲')    // 甲时
  assert.equal(c.fuGan, '辛')      // 甲时遁甲：甲午辛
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
  assert.equal(c.star, '天柱')
  assert.equal(c.god, '九地')      // 八神走外环，跳过中宫：4→7 阴遁逆行
  assert.equal(c.hours, 32)
  assert.equal(c.minute, 0)
})

test('奇门纯函数：同一 now 与 R 输出一致', () => {
  const now = new Date('2026-11-19T19:30:00+08:00')
  assert.deepEqual(qimenChart(now, 6), qimenChart(now, 6))
})

test('用神宫为中宫（R=4）：方向中宫、星寄坤2天芮', () => {
  const c = qimenChart(new Date('2026-11-19T19:30:00+08:00'), 4)
  assert.equal(c.gong, 5)
  assert.equal(c.direction, '中宫')
  assert.equal(c.star, '天芮')
})

test('值使门落中宫：门为死门，应期按原始宫数 2 计', () => {
  const c = qimenChart(new Date('2026-01-01T04:00:00+08:00'), 6)
  assert.equal(c.menGong, 5)
  assert.equal(c.men, '死门')
  assert.equal(c.ju, 3)
  assert.equal(c.gong, 7)
  assert.equal(c.hours, (c.gong + 2 + c.ju) * 2) // 24，非 (gong+5+ju)*2
})

test('春分：阳遁下元 1 局', () => {
  const c = qimenChart(new Date('2026-03-20T12:00:00+08:00'), 6)
  assert.equal(c.jieqi, '春分')
  assert.equal(c.yinyang, '阳遁')
  assert.equal(c.yuan, 2)
  assert.equal(c.ju, 1)
})

test('甲戌日：下元（三元取余为 2）', () => {
  const c = qimenChart(new Date('2026-03-01T12:00:00+08:00'), 6)
  assert.equal(c.dayGanZhi, '甲戌')
  assert.equal(c.yuan, 2)
})
