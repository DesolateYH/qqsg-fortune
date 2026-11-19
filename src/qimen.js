import lunar from 'lunar-javascript'
import {
  JIEQI, JU, YI, DOORS, STARS, GODS, GAN, ZHI, DUN_GAN, GONG_DIRECTION,
} from './constants.js'
import { natalGong } from './natal.js'

// 八神所在的外环宫位（中宫 5 跳过，中宫寄坤 2）
const GOD_RING = [1, 2, 3, 4, 6, 7, 8, 9]
const ringIdx = p => GOD_RING.indexOf(p === 5 ? 2 : p)

/** 六十甲子序号（甲子=0） */
export function ganzhiIndex(ganzhi) {
  const g = GAN.indexOf(ganzhi[0])
  const z = ZHI.indexOf(ganzhi[1])
  for (let n = 0; n < 60; n++) {
    if (n % 10 === g && n % 12 === z) return n
  }
  throw new Error(`非法干支 ${ganzhi}`)
}

/** 宫位推进：阳遁顺行、阴遁逆行，返回 1..9 */
function moveGong(from, steps, yinyang) {
  const delta = yinyang === '阳遁' ? steps : -steps
  return ((((from - 1 + delta) % 9) + 9) % 9) + 1
}

/** 三奇六仪第 i 个（i=0..8）落在哪宫 */
export function yiGong(i, ju, yinyang) {
  return moveGong(ju, i, yinyang)
}

/**
 * 奇门遁甲起局：时间定局、角色 id 报数定用神宫。
 */
export function qimenChart(now, R, birthYear = null) {
  const l = lunar.Lunar.fromDate(now)
  const jieqi = l.getJieQi() || (l.getPrevJieQi()?.getName() ?? '')
  if (!JIEQI.includes(jieqi)) throw new Error(`无法识别节气 ${jieqi}`)

  const yinyang = JIEQI.indexOf(jieqi) < 12 ? '阳遁' : '阴遁'
  const dayGz = ganzhiIndex(l.getDayInGanZhi())
  const yuan = Math.floor((dayGz % 15) / 5)
  const ju = JU[yinyang][jieqi][yuan]

  // 时辰与时干支（五鼠遁：时干 = (日干*2 + 时支序) % 10）
  const h = Math.floor(((now.getHours() + 1) % 24) / 2)
  const hourZhi = ZHI[h]
  const dayGan = dayGz % 10
  const hourGan = GAN[(dayGan * 2 + h) % 10]

  // 值符：时干落宫（甲用遁甲六仪）
  const fuGan = hourGan === '甲' ? DUN_GAN[hourZhi] : hourGan
  const yiIndex = YI.indexOf(fuGan)
  const fuGong = yiGong(yiIndex, ju, yinyang)

  // 值使门：自值符宫按时支序数顺/逆行
  const menGong = moveGong(fuGong, h, yinyang)
  const men = DOORS[menGong] ?? (menGong === 5 ? DOORS[2] : '')
  // 应期内 d 取该门原始宫数；中宫寄坤 2
  const menOriginalGong = menGong === 5 ? 2 : menGong

  // 用神宫：报数取宫
  const gong = (R % 9) + 1

  // 年命落宫：出生年干遁入六仪后按本局落宫（独立一路，不改方位）
  const natal = birthYear != null ? natalGong(birthYear, ju, yinyang, yiGong) : null

  // 用神宫上的星、神（中宫寄坤2；八神走外环，跳过中宫）
  const starGong = gong === 5 ? 2 : gong
  const star = STARS[starGong] ?? ''
  const start = ringIdx(fuGong)
  const target = ringIdx(gong)
  const godIndex = yinyang === '阳遁'
    ? ((target - start) % 8 + 8) % 8
    : ((start - target) % 8 + 8) % 8
  const god = GODS[godIndex]

  return {
    method: 'qimen',
    lunar: `${l.getYearInGanZhi()}年 农历${Math.abs(l.getMonth())}月${l.getDay()}日`,
    jieqi, yinyang, yuan, ju,
    dayGanZhi: l.getDayInGanZhi(),
    hourGan, hourZhi,
    fuGan, fuGong,
    menGong, men, star, god,
    natal,
    R, gong,
    direction: GONG_DIRECTION[gong],
    hours: (gong + menOriginalGong + ju) * 2,
    minute: (ju * 10) % 60,
  }
}
