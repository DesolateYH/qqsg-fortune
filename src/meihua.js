import lunar from 'lunar-javascript'
import { GUA, GONG_DIRECTION, ZHI } from './constants.js'

/** 由 UTC+8 的墙上时间取时辰序数（子=1..亥=12） */
export function hourBranch(now) {
  const h = now.getHours()
  return Math.floor(((h + 1) % 24) / 2) + 1
}

/**
 * 梅花易数起卦：时间（农历年月日时）+ 角色 id 数字和。
 * R 为角色 id 数字和，由 divine.js 计算后传入。
 */
export function meihuaChart(now, R, yearNum = 0) {
  const l = lunar.Lunar.fromDate(now)
  const Y = ZHI.indexOf(l.getYearZhi()) + 1
  const M = Math.abs(l.getMonth())
  const D = l.getDay()
  const H = hourBranch(now)

  // 年命支数并入起卦：问事人出生之年也参与取卦
  const U = ((Y + M + D + R + yearNum) % 8) || 8
  const L = ((Y + M + D + H + R + yearNum) % 8) || 8
  const A = ((Y + M + D + H + R + yearNum) % 6) || 6

  const upper = GUA[U].name
  const lower = GUA[L].name
  const used = A >= 4 ? upper : lower
  const gong = GUA[[U, L].find(n => GUA[n].name === used)].gong

  return {
    method: 'meihua',
    lunar: `${l.getYearInGanZhi()}年 农历${M}月${D}日 ${ZHI[H - 1]}时`,
    Y, M, D, H, R, yearNum,
    U, L, A,
    upper, lower, moving: A, used,
    gong,
    direction: GONG_DIRECTION[gong],
    hours: (U + L + A) * 2,
    minute: (A * 10) % 60,
  }
}
