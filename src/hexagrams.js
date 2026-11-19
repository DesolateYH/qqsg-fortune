// 梅花易数 64 卦查表。上卦 + 下卦 → 卦名/卦辞/白话。
// 卦辞取自《周易》通行本（公有领域），白话为通俗简释。
// 键名 = 上卦名 + 下卦名，例如 '坎震' = 上坎(水)下震(雷) = 水雷屯。

export const TRIGRAM_INFO = {
  乾: { symbol: '☰', nature: '天', element: '金' },
  兑: { symbol: '☱', nature: '泽', element: '金' },
  离: { symbol: '☲', nature: '火', element: '火' },
  震: { symbol: '☳', nature: '雷', element: '木' },
  巽: { symbol: '☴', nature: '风', element: '木' },
  坎: { symbol: '☵', nature: '水', element: '水' },
  艮: { symbol: '☶', nature: '山', element: '土' },
  坤: { symbol: '☷', nature: '地', element: '土' },
}

// 五行相生：木→火→土→金→水→木；相克：木→土→水→火→金→木
const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }
const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }

/** 体用生克关系。传入体卦、用卦的卦名 */
export function tiYongRelation(ti, yong) {
  const tiE = TRIGRAM_INFO[ti].element
  const yongE = TRIGRAM_INFO[yong].element
  if (tiE === yongE) return { key: '比和', text: '体用比和，同气相助，诸事顺遂。' }
  if (SHENG[yongE] === tiE) return { key: '用生体', text: '用生体，外力相助，有贵人扶持，吉。' }
  if (SHENG[tiE] === yongE) return { key: '体生用', text: '体生用，我方付出耗神，事多费力。' }
  if (KE[tiE] === yongE) return { key: '体克用', text: '体克用，我可制事，虽费力但可成。' }
  if (KE[yongE] === tiE) return { key: '用克体', text: '用克体，受阻受制，宜守不宜进。' }
  return { key: '平', text: '体用平稳，无事无咎。' }
}

export const HEXAGRAMS = {
  // ── 上乾 ──
  乾乾: { name: '乾为天', judgment: '元亨利贞。', meaning: '刚健中正，万事亨通，宜守正道、主动进取。' },
  乾兑: { name: '天泽履', judgment: '履虎尾，不咥人，亨。', meaning: '如履虎尾，谨慎守礼可化险为夷。' },
  乾离: { name: '天火同人', judgment: '同人于野，亨，利涉大川。', meaning: '与人和同，凝聚共识，利于合作办大事。' },
  乾震: { name: '天雷无妄', judgment: '无妄，元亨利贞。', meaning: '不妄为、循正道，意外之福自来。' },
  乾巽: { name: '天风姤', judgment: '姤，遇也。女壮，勿用取女。', meaning: '不期而遇，需防小人、守正勿贪。' },
  乾坎: { name: '天水讼', judgment: '有孚窒惕，中吉终凶。', meaning: '争讼虽有小利，久争必凶，宜和解。' },
  乾艮: { name: '天山遁', judgment: '遁，亨，小利贞。', meaning: '退避保身为宜，勿恋栈，守正待时。' },
  乾坤: { name: '天地否', judgment: '否之匪人，不利君子贞。', meaning: '天地不交，闭塞不通，宜收敛自保。' },
  // ── 上兑 ──
  兑乾: { name: '泽天夬', judgment: '夬，扬于王庭，孚号有厉。', meaning: '决断去邪，需正大光明、谨慎行事。' },
  兑兑: { name: '兑为泽', judgment: '兑，亨，利贞。', meaning: '喜悦和悦，利于交流合作，忌口舌。' },
  兑离: { name: '泽火革', judgment: '革，己日乃孚，元亨利贞。', meaning: '变革除旧，时机成熟则吉，须取信于人。' },
  兑震: { name: '泽雷随', judgment: '随，元亨利贞，无咎。', meaning: '随顺时势、择善而从，可无过失。' },
  兑巽: { name: '泽风大过', judgment: '大过，栋桡，利有攸往。', meaning: '负担过重，非常之时用非常手段。' },
  兑坎: { name: '泽水困', judgment: '困，亨，贞，大人吉。', meaning: '处困守志，虽困顿而能亨通。' },
  兑艮: { name: '泽山咸', judgment: '咸，亨，利贞，取女吉。', meaning: '感应相通，感情融洽，宜守正。' },
  兑坤: { name: '泽地萃', judgment: '萃，亨。王假有庙，利见大人。', meaning: '汇聚人心，宜聚合力量、见贤者。' },
  // ── 上离 ──
  离乾: { name: '火天大有', judgment: '大有，元亨。', meaning: '盛大富有，光明普照，宜谦逊守成。' },
  离兑: { name: '火泽睽', judgment: '睽，小事吉。', meaning: '彼此背离，宜求同存异，小事可为。' },
  离离: { name: '离为火', judgment: '离，利贞，亨。畜牝牛吉。', meaning: '附丽光明，宜柔顺守正，忌急躁。' },
  离震: { name: '火雷噬嗑', judgment: '噬嗑，亨，利用狱。', meaning: '扫除障碍，明断是非，利于执法。' },
  离巽: { name: '火风鼎', judgment: '鼎，元吉，亨。', meaning: '鼎新革故，养贤任能，大吉。' },
  离坎: { name: '火水未济', judgment: '未济，亨。小狐汔济，濡其尾。', meaning: '事未成，需谨慎推进，防功亏一篑。' },
  离艮: { name: '火山旅', judgment: '旅，小亨，旅贞吉。', meaning: '行旅在外，宜谦逊谨慎，守正得安。' },
  离坤: { name: '火地晋', judgment: '晋，康侯用锡马蕃庶。', meaning: '上进光明，宜积极进取、得贵人赏。' },
  // ── 上震 ──
  震乾: { name: '雷天大壮', judgment: '大壮，利贞。', meaning: '阳气壮盛，宜守正勿妄动，防过刚。' },
  震兑: { name: '雷泽归妹', judgment: '归妹，征凶，无攸利。', meaning: '不当之合，宜守礼勿躁进。' },
  震离: { name: '雷火丰', judgment: '丰，亨。勿忧，宜日中。', meaning: '丰盛光明，宜把握鼎盛、防盛极而衰。' },
  震震: { name: '震为雷', judgment: '震，亨。震来虩虩，笑言哑哑。', meaning: '震动惊惧，宜镇定自守，恐惧致福。' },
  震巽: { name: '雷风恒', judgment: '恒，亨，无咎，利贞。', meaning: '恒久有常，宜坚持正道、持之以恒。' },
  震坎: { name: '雷水解', judgment: '解，利西南，其来复吉。', meaning: '困难消解，宜休养生息，速往则吉。' },
  震艮: { name: '雷山小过', judgment: '小过，亨，利贞。', meaning: '小有过越，宜下不宜上，谨守分寸。' },
  震坤: { name: '雷地豫', judgment: '豫，利建侯行师。', meaning: '安乐愉悦，宜顺势而为、有所作为。' },
  // ── 上巽 ──
  巽乾: { name: '风天小畜', judgment: '小畜，亨。密云不雨。', meaning: '小有积蓄，力量不足，宜耐心等待。' },
  巽兑: { name: '风泽中孚', judgment: '中孚，豚鱼吉，利涉大川。', meaning: '内心诚信，可感化万物，利办大事。' },
  巽离: { name: '风火家人', judgment: '家人，利女贞。', meaning: '家道端正，各安其位，宜治家守序。' },
  巽震: { name: '风雷益', judgment: '益，利有攸往，利涉大川。', meaning: '增益有利，宜主动施益、进取有为。' },
  巽巽: { name: '巽为风', judgment: '巽，小亨，利有攸往，利见大人。', meaning: '柔顺谦逊，宜顺势渐进、见贤者。' },
  巽坎: { name: '风水涣', judgment: '涣，亨。利涉大川。', meaning: '涣散分离，宜聚合人心、化解隔阂。' },
  巽艮: { name: '风山渐', judgment: '渐，女归吉，利贞。', meaning: '循序渐进，宜稳扎稳打、守正得吉。' },
  巽坤: { name: '风地观', judgment: '观，盥而不荐，有孚颙若。', meaning: '观察省思，宜端正表率、以德服人。' },
  // ── 上坎 ──
  坎乾: { name: '水天需', judgment: '需，有孚，光亨，贞吉，利涉大川。', meaning: '等待时机，诚心守正，终可亨通。' },
  坎兑: { name: '水泽节', judgment: '节，亨。苦节不可贞。', meaning: '节制有度，宜自律适中，忌过分苛刻。' },
  坎离: { name: '水火既济', judgment: '既济，亨小，利贞，初吉终乱。', meaning: '事已成，宜守成防乱，慎终如始。' },
  坎震: { name: '水雷屯', judgment: '屯，元亨利贞，勿用有攸往。', meaning: '初生艰难，宜蓄势待时，勿急进。' },
  坎巽: { name: '水风井', judgment: '井，改邑不改井，无丧无得。', meaning: '井养不穷，宜安守本分、德行如井。' },
  坎坎: { name: '坎为水', judgment: '坎，有孚，维心亨，行有尚。', meaning: '重险当前，宜诚心坚定，可渡险。' },
  坎艮: { name: '水山蹇', judgment: '蹇，利西南，往得中也。', meaning: '前行艰难，宜退守就易、求助贤者。' },
  坎坤: { name: '水地比', judgment: '比，吉。原筮元永贞，无咎。', meaning: '相亲相辅，宜择善依附、团结和睦。' },
  // ── 上艮 ──
  艮乾: { name: '山天大畜', judgment: '大畜，利贞，不家食吉。', meaning: '大量蓄积，宜畜德蓄才、济世有为。' },
  艮兑: { name: '山泽损', judgment: '损，有孚，元吉，无咎。', meaning: '减损有度，宜舍小得大、诚心为上。' },
  艮离: { name: '山火贲', judgment: '贲，亨。小利有攸往。', meaning: '文饰之美，宜修饰外表但不失实质。' },
  艮震: { name: '山雷颐', judgment: '颐，贞吉。观颐，自求口实。', meaning: '颐养之道，宜慎言节食、养正。' },
  艮巽: { name: '山风蛊', judgment: '蛊，元亨，利涉大川。', meaning: '整治积弊，宜拨乱反正、勇于担当。' },
  艮坎: { name: '山水蒙', judgment: '蒙，亨。童蒙求我。', meaning: '蒙昧初开，宜请教明师、启发心智。' },
  艮艮: { name: '艮为山', judgment: '艮，止也。时止则止，时行则行。', meaning: '静止如山，宜知止守静、适可而止。' },
  艮坤: { name: '山地剥', judgment: '剥，不利有攸往。', meaning: '剥落衰败，宜顺时止步、保存元气。' },
  // ── 上坤 ──
  坤乾: { name: '地天泰', judgment: '泰，小往大来，吉亨。', meaning: '天地交泰，通泰安和，宜积极进取。' },
  坤兑: { name: '地泽临', judgment: '临，元亨利贞，至于八月有凶。', meaning: '临近督导，宜把握当下、居安思危。' },
  坤离: { name: '地火明夷', judgment: '明夷，利艰贞。', meaning: '光明受伤，宜韬光养晦、守坚贞。' },
  坤震: { name: '地雷复', judgment: '复，亨。出入无疾，朋来无咎。', meaning: '阳气复生，宜休养生息、重新开始。' },
  坤巽: { name: '地风升', judgment: '升，元亨，用见大人，勿恤。', meaning: '顺势上升，宜积小成大、见贤者。' },
  坤坎: { name: '地水师', judgment: '师，贞，丈人吉，无咎。', meaning: '兴师动众，宜纪律严明、任用贤能。' },
  坤艮: { name: '地山谦', judgment: '谦，亨，君子有终。', meaning: '谦逊有德，宜低调守谦，终得善果。' },
  坤坤: { name: '坤为地', judgment: '坤，元亨，利牝马之贞。', meaning: '厚德载物，宜柔顺包容、踏实承载。' },
}

export function getHexagram(upper, lower) {
  const entry = HEXAGRAMS[upper + lower]
  if (!entry) throw new Error(`找不到卦象：${upper}${lower}`)
  return {
    key: upper + lower,
    ...entry,
    upperSymbol: TRIGRAM_INFO[upper].symbol,
    lowerSymbol: TRIGRAM_INFO[lower].symbol,
  }
}
