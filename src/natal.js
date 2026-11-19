// 年命：出生年 → 年干支（梅花取年支数并入起卦；奇门取年命落宫）。
// 六十甲子以 1984 甲子年为锚：(year - 4) % 10 / % 12。

import { GAN, ZHI, DUN_GAN, YI, GONG_DIRECTION } from './constants.js'

/** 出生年 → 年干支，如 1990 → 庚午 */
export function yearGanZhi(year) {
  return GAN[(year - 4) % 10] + ZHI[(year - 4) % 12]
}

/** 出生年 → 年支序数（子=1…亥=12），梅花起卦并入用 */
export function yearZhiNum(year) {
  return ZHI.indexOf(ZHI[(year - 4) % 12]) + 1
}

/**
 * 年命落宫：年干遁入三奇六仪后，按当前局的阴阳遁/局数落宫。
 * 甲用遁甲六仪（甲子戊…），与奇门值符取干同法。
 * yiGong(i, ju, yinyang) 由调用方传入（即 qimen.js 的局盘函数），避免循环依赖。
 */
export function natalGong(year, ju, yinyang, yiGong) {
  const gan = yearGanZhi(year)[0]
  const zhi = yearGanZhi(year)[1]
  const fuGan = gan === '甲' ? DUN_GAN[zhi] : gan
  const gong = yiGong(YI.indexOf(fuGan), ju, yinyang)
  return { gong, direction: GONG_DIRECTION[gong], ganZhi: yearGanZhi(year) }
}
