import test from 'node:test'
import assert from 'node:assert/strict'
import { divine, roleDigitSum, formatTarget } from '../src/divine.js'

const NOW = new Date('2026-11-19T19:30:00+08:00')

test('角色 id 数字和：纯数字与混合字符', () => {
  assert.equal(roleDigitSum('123456789'), 45)
  assert.equal(roleDigitSum('a1'), 1 + ('a'.charCodeAt(0) % 10))
})

test('梅花：固定输入得出时间与地点', () => {
  const r = divine({ roleId: '123', method: 'meihua', place: 'qishan' }, NOW)
  assert.equal(r.castAt, '2026-11-19 19:30')
  assert.equal(r.lunar, '丙午年 农历10月11日 戌时')
  assert.equal(r.time, '2026-11-20 21:40')
  assert.equal(r.location, '正南')
  assert.equal(r.place, '岐山')
  assert.equal(r.chart.method, 'meihua')
  assert.equal(r.reading.type, 'meihua')
  assert.equal(r.reading.title, '火水未济')
})

test('奇门：固定输入得出时间与地点', () => {
  const r = divine({ roleId: '123', method: 'qimen', place: 'tianshu' }, NOW)
  assert.equal(r.time, '2026-11-20 17:00')
  assert.equal(r.location, '西南')
  assert.equal(r.place, '天书')
  assert.equal(r.chart.ju, 6)
  assert.equal(r.reading.type, 'qimen')
  assert.match(r.reading.title, /门·.*星|门·/)
})

test('输入校验：空 id / 超长 id / 非法 method / 非法 place', () => {
  assert.throws(() => divine({ roleId: '', method: 'meihua', place: 'qishan' }, NOW), /角色 id/)
  assert.throws(() => divine({ roleId: 'x'.repeat(65), method: 'meihua', place: 'qishan' }, NOW), /长度/)
  assert.throws(() => divine({ roleId: '1', method: 'ba zi', place: 'qishan' }, NOW), /术数/)
  assert.throws(() => divine({ roleId: '1', method: 'meihua', place: 'xxx' }, NOW), /地点/)
})

test('所占之事参与起卦：同角色同时辰不同副本得出不同方位', () => {
  const dirs = ['qishan', 'yunmeng', 'hefei', 'tianshu'].map(place =>
    divine({ roleId: '123', method: 'meihua', place }, NOW).location)
  assert.equal(new Set(dirs).size, 4)
  const qDirs = ['qishan', 'yunmeng', 'hefei', 'tianshu'].map(place =>
    divine({ roleId: '123', method: 'qimen', place }, NOW).chart.gong)
  assert.equal(new Set(qDirs).size, 4)
})

test('同参数完全可复现；换角色 id 结果变化', () => {
  const a = divine({ roleId: '123', method: 'meihua', place: 'hefei' }, NOW)
  const b = divine({ roleId: '123', method: 'meihua', place: 'hefei' }, NOW)
  const c = divine({ roleId: '124', method: 'meihua', place: 'hefei' }, NOW)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, c)
})
