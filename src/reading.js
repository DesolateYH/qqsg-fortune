// 卦象解读：梅花用 64 卦，奇门用「门·星·神」格局。全部写死数据，不调 LLM。

import { getHexagram, tiYongRelation } from './hexagrams.js'

/** 奇门八门含义（写死） */
const DOOR_MEANING = {
  休门: '休养生息、吉。宜养精蓄锐、求见贵人；开包得闲适小获。',
  生门: '生发有利、大吉。宜求财开张；开包主进项丰厚。',
  伤门: '损伤耗损、凶。宜捕猎讨债；开包恐有小损或空手。',
  杜门: '闭塞不通、凶中带吉。宜藏身守密；开包主所得不出众。',
  景门: '光明虚幻、中吉。宜文书求名；开包主好看但不实在。',
  死门: '停滞死寂、凶。宜了结收尾；开包主所得甚微。',
  惊门: '惊恐口舌、凶。宜游说诉讼；开包主虚惊或波折。',
  开门: '开通顺利、大吉。宜开张求官；开包主开门见喜。',
}

/** 奇门九星含义（写死） */
const STAR_MEANING = {
  天蓬: '贪狼凶星，主奔波耗损，宜守不宜冒进。',
  天芮: '病星，主纠缠拖累，宜缓图、忌强求。',
  天冲: '勇武之星，主动荡出击，宜快不宜迟。',
  天辅: '文教吉星，主贵人相助，宜求贤问策。',
  天禽: '中宫贵星，主中正平和，诸事得稳。',
  天心: '医药谋略之星，主智取，宜谋划后动。',
  天柱: '阻碍凶星，主挫折破坏，宜防意外。',
  天任: '稳重吉星，主承载积累，宜稳步推进。',
  天英: '文明之星，主显扬急躁，宜文书、忌冲动。',
}

/** 奇门八神含义（写死） */
const GOD_MEANING = {
  值符: '贵神首座，主权威吉庆，诸事多助。',
  腾蛇: '虚惊之神，主缠绕反复，事多周折。',
  太阴: '隐秘之神，主暗中相助，宜低调行事。',
  六合: '和合之神，主合作成事，宜合不宜分。',
  白虎: '凶猛之神，主伤灾争斗，宜防冲突。',
  玄武: '暗昧之神，主耗损欺瞒，宜防小人。',
  九地: '柔静之神，主稳固久长，宜守宜藏。',
  九天: '高远之神，主张扬进取，宜远行扩张。',
}

export function meihuaReading(chart) {
  const hex = getHexagram(chart.upper, chart.lower)
  const ti = chart.used === chart.upper ? chart.lower : chart.upper
  const yong = chart.used
  const rel = tiYongRelation(ti, yong)
  return {
    type: 'meihua',
    title: hex.name,
    symbol: `${hex.upperSymbol}\n${hex.lowerSymbol}`, // 上卦 / 下卦
    judgment: hex.judgment,
    summary: hex.meaning,
    lines: [
      { label: '体用', text: `${ti}为体、${yong}为用；${rel.text}` },
      { label: '动爻', text: `第 ${chart.moving} 爻动，应期以此爻数取。` },
      ...(chart.yearNum ? [{ label: '年命', text: `出生年支数 ${chart.yearNum} 已并入起卦取数。` }] : []),
    ],
    verdict: rel.key === '用克体' || rel.key === '体生用' ? '平平' :
      rel.key === '比和' || rel.key === '用生体' ? '吉' : '小吉',
  }
}

export function qimenReading(chart) {
  const c = chart ?? {}
  const men = Object.hasOwn(DOOR_MEANING, c.men) ? c.men : '死门'
  const star = Object.hasOwn(STAR_MEANING, c.star) ? c.star : '天芮'
  const god = Object.hasOwn(GOD_MEANING, c.god) ? c.god : '值符'
  const direction = c.direction || '中宫'
  const gong = c.gong || 5
  return {
    type: 'qimen',
    title: `${men}·${star}·${god}`,
    judgment: `用神落${direction}第 ${gong} 宫，${men}主事。`,
    summary: `用神临${star}，又得${god}；${DOOR_MEANING[men]}`,
    lines: [
      { label: men, text: DOOR_MEANING[men] },
      { label: star, text: STAR_MEANING[star] },
      { label: god, text: GOD_MEANING[god] },
      ...(chart.natal ? [{ label: '年命', text: `${chart.natal.ganZhi}年命落${chart.natal.direction}${chart.natal.gong}宫，为问事人本命之方。` }] : []),
    ],
    verdict: /大吉|吉/.test(DOOR_MEANING[men]) && !/凶/.test(DOOR_MEANING[men]) ? '吉' :
      /凶/.test(DOOR_MEANING[men]) ? '凶' : '平平',
  }
}
