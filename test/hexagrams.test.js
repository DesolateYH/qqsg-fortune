import test from 'node:test'
import assert from 'node:assert/strict'
import { HEXAGRAMS, getHexagram, tiYongRelation, TRIGRAM_INFO } from '../src/hexagrams.js'
import { meihuaReading, qimenReading } from '../src/reading.js'

const GUAS = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤']

test('64 卦表齐全、卦名不重复', () => {
  assert.equal(Object.keys(HEXAGRAMS).length, 64)
  assert.equal(new Set(Object.values(HEXAGRAMS).map(h => h.name)).size, 64)
  for (const u of GUAS) for (const l of GUAS) {
    const h = getHexagram(u, l)
    assert.ok(h.name && h.judgment && h.meaning, `${u}${l} 字段缺失`)
  }
})

test('查表边界：乾乾/坤坤/坎震', () => {
  assert.equal(getHexagram('乾', '乾').name, '乾为天')
  assert.equal(getHexagram('坤', '坤').name, '坤为地')
  assert.equal(getHexagram('坎', '震').name, '水雷屯')
})

test('体用生克五种关系', () => {
  assert.equal(tiYongRelation('乾', '坤').key, '用生体')    // 用坤土生体乾金
  assert.equal(tiYongRelation('兑', '坎').key, '体生用')    // 体兑金生用坎水
  assert.equal(tiYongRelation('乾', '乾').key, '比和')
  assert.equal(tiYongRelation('坤', '坎').key, '体克用')    // 体坤土克用坎水
  assert.equal(tiYongRelation('离', '坎').key, '用克体')    // 用坎水克体离火
})

test('梅花解读给出卦名、卦辞、体用、断语', () => {
  const chart = { upper: '兑', lower: '巽', used: '巽', moving: 3 }
  const r = meihuaReading(chart)
  assert.equal(r.type, 'meihua')
  assert.equal(r.title, '泽风大过')
  assert.ok(r.judgment && r.summary)
  assert.equal(r.lines.length, 2)
  assert.ok(['吉', '小吉', '平平'].includes(r.verdict))
})

test('奇门解读给出门星神与断语', () => {
  const chart = { men: '生门', star: '天辅', god: '值符', gong: 3, direction: '正东' }
  const r = qimenReading(chart)
  assert.equal(r.type, 'qimen')
  assert.equal(r.title, '生门·天辅·值符')
  assert.equal(r.lines.length, 3)
  assert.equal(r.verdict, '吉')
})
