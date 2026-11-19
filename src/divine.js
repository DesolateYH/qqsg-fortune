import { PLACES, PLACE_NUMBER } from './constants.js'
import { meihuaChart } from './meihua.js'
import { qimenChart } from './qimen.js'
import { meihuaReading, qimenReading } from './reading.js'
import { yearGanZhi, yearZhiNum } from './natal.js'

const METHODS = new Set(['meihua', 'qimen'])

/** 角色 id → 数字和：数字取面值，其余按 UTF-16 code unit % 10 */
export function roleDigitSum(roleId) {
  let sum = 0
  for (let i = 0; i < roleId.length; i++) {
    const code = roleId.charCodeAt(i)
    sum += code >= 48 && code <= 57 ? code - 48 : code % 10
  }
  return sum
}

/** Date → YYYY-MM-DD HH:mm（UTC+8 墙上时间） */
export function formatClock(t) {
  const p = n => String(n).padStart(2, '0')
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}`
}

/** now + hours 小时，分钟设为 minute，秒/毫秒归零，格式 YYYY-MM-DD HH:mm */
export function formatTarget(now, hours, minute) {
  const t = new Date(now.getTime() + hours * 3600_000)
  t.setMinutes(minute, 0, 0)
  return formatClock(t)
}

export function divine(input, now = new Date()) {
  const { roleId, method, place, birthYear } = input ?? {}
  if (typeof roleId !== 'string' || roleId.length === 0) throw new Error('角色 id 不能为空')
  if (roleId.length > 64) throw new Error('角色 id 长度不能超过 64')
  if (!METHODS.has(method)) throw new Error('术数只能是 meihua 或 qimen')
  if (!Object.hasOwn(PLACES, place)) throw new Error('地点不合法')
  if (!Number.isInteger(birthYear) || birthYear < 1900 || birthYear > now.getFullYear()) {
    throw new Error('出生年份需在 1900 到今年之间')
  }

  if (new Date().getTimezoneOffset() !== -480) {
    throw new Error('服务必须运行在 UTC+8 时区（TZ=Asia/Shanghai）')
  }

  // 报数 = 角色 id 数字和 + 所占之事的数：问不同的事，起出的卦/用神宫不同
  const R = roleDigitSum(roleId) + PLACE_NUMBER[place]
  const yearNum = yearZhiNum(birthYear)          // 梅花：出生年支数并入起卦
  const chart = method === 'meihua'
    ? meihuaChart(now, R, yearNum)
    : qimenChart(now, R, birthYear)              // 奇门：另算年命落宫

  return {
    castAt: formatClock(now),
    lunar: chart.lunar,
    time: formatTarget(now, chart.hours, chart.minute),
    location: chart.direction,
    place: PLACES[place].name,
    method,
    birth: { year: birthYear, ganZhi: yearGanZhi(birthYear) },
    chart,
    reading: method === 'meihua' ? meihuaReading(chart) : qimenReading(chart),
  }
}
