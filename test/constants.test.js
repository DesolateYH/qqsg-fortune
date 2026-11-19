import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GUA, GONG_DIRECTION, PLACES, JIEQI, JU,
  YI, DOORS, STARS, GODS, GAN, ZHI, DUN_GAN,
} from '../src/constants.js'

test('八卦先天数、宫数、五行齐全', () => {
  assert.equal(GUA[1].name, '乾')
  assert.equal(GUA[1].gong, 6)
  assert.equal(GUA[5].name, '巽')
  assert.equal(GUA[5].gong, 4)
  assert.equal(Object.keys(GUA).length, 8)
})

test('九宫方位表是 1..9 且中宫为 5', () => {
  assert.deepEqual(Object.keys(GONG_DIRECTION).sort(), ['1','2','3','4','5','6','7','8','9'])
  assert.equal(GONG_DIRECTION[5], '中宫')
  assert.equal(GONG_DIRECTION[3], '正东')
})

test('四个地点各有 9 个点位且一一对应宫数', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), ['hefei','qishan','tianshu','yunmeng'])
  for (const p of Object.values(PLACES)) {
    assert.deepEqual(Object.keys(p.points).sort(), ['1','2','3','4','5','6','7','8','9'])
  }
  assert.equal(PLACES.qishan.points[3], '第三关·东麓箭塔')
  assert.equal(PLACES.tianshu.points[5], '天书中枢·本命灵台')
})

test('节气表 24 项，阴阳遁局表各覆盖 12 节气 × 3 元', () => {
  assert.equal(JIEQI.length, 24)
  assert.equal(JIEQI[0], '冬至')
  assert.equal(JIEQI[12], '夏至')
  assert.deepEqual(JU.阳遁['冬至'], [1,2,3])
  assert.deepEqual(JU.阴遁['夏至'], [9,6,3])
  assert.deepEqual(JU.阴遁['立冬'], [6,3,9])
  assert.equal(Object.keys(JU.阳遁).length, 12)
  assert.equal(Object.keys(JU.阴遁).length, 12)
})

test('三奇六仪、八门、九星、八神、干支常量', () => {
  assert.deepEqual(YI, ['戊','己','庚','辛','壬','癸','丁','丙','乙'])
  assert.equal(DOORS[3], '伤门')
  assert.equal(STARS[1], '天蓬')
  assert.deepEqual(GODS.slice(0, 3), ['值符','腾蛇','太阴'])
  assert.equal(GAN[0], '甲')
  assert.equal(ZHI[10], '戌')
  assert.equal(DUN_GAN['子'], '戊')
  assert.equal(DUN_GAN['寅'], '癸')
})
