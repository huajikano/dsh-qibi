/**
 * Genre-adaptive writing workbench profiles.
 *
 * Keeps xianxia/web-fiction defaults intact while adapting character-ledger
 * labels, AI editorial presets, and chapter mood chips for romance, historical,
 * mystery, and literary writers.
 */

export const MOOD_OPTIONS = Object.freeze([
  { id: 'sweet', label: '甜', color: '#c45b79' },
  { id: 'angst', label: '虐', color: '#5c6e91' },
  { id: 'tension', label: '拉扯', color: '#a15c82' },
  { id: 'hype', label: '燃', color: '#c25934' },
  { id: 'mystery', label: '悬疑', color: '#56647a' },
  { id: 'healing', label: '治愈', color: '#3b8266' },
  { id: 'transition', label: '过渡', color: '#7a756c' },
  { id: 'climax', label: '高潮', color: '#b53f3f' },
])

export const GENRE_PROFILE_OPTIONS = Object.freeze([
  { id: 'auto', label: '智能默认（遇混合/原创不强套模板）' },
  { id: 'freeform', label: '无模板 / 自由原创' },
  { id: 'romance', label: '言情 / 感情向' },
  { id: 'historical', label: '古风 / 群像 / 历史' },
  { id: 'mystery', label: '悬疑 / 推理 / 惊悚' },
  { id: 'literary', label: '现实 / 文艺 / 治愈' },
  { id: 'xianxia', label: '玄幻 / 仙侠 / 奇幻' },
  { id: 'general', label: '通用' },
])

const BASE_STATE_LABELS = {
  location: '当前位置',
  realm: '境界 / 等级',
  inventory: '持有道具',
  statusEffects: '伤病 / 状态',
  recentEvents: '近期事件',
  keyRelationships: '关键关系',
  notes: '备注',
}

const BASE_PRESETS = [
  '加强冲突和压迫感',
  '精简冗长描写，节奏再快一些',
  '人物对话更贴合各自性格与口吻',
  '章末留一个悬念钩子',
  '减少解释性旁白，用动作与细节表达',
]

export const GENRE_PROFILES = Object.freeze({
  freeform: {
    id: 'freeform',
    label: '无模板 / 自由原创',
    stateLabels: {
      location: '所在空间',
      realm: '当前状态 / 阶段',
      inventory: '关联物件 / 媒介',
      statusEffects: '处境 / 变化',
      recentEvents: '关键经历',
      keyRelationships: '关系 / 联结',
      notes: '自由备注',
    },
    statePlaceholders: {
      location: '现实地点、梦层、维度或精神空间',
      realm: '任何你想跟踪的阶段、形态或变化',
      inventory: '物件、记忆、契约、概念或媒介',
      statusEffects: '此时的身体、意识或状态',
      recentEvents: '刚发生或正在发酵的事',
      keyRelationships: '彼此之间的联结与称呼变化',
      notes: '只写你需要记住的东西',
    },
    aiPresets: [
      '给 3 个不按套路走的后续走向',
      '推翻我原本最容易想到的展开',
      '只检查这套自创规则有没有自相矛盾',
      '保留我的怪异语感，不要改平',
      '把这一幕再往荒诞或更陌生处推一步',
    ],
    goalDoneMessage: '今天按自己的节奏写下了 {n} 字。',
  },
  general: {
    id: 'general',
    label: '通用',
    stateLabels: BASE_STATE_LABELS,
    statePlaceholders: {
      location: '所在地点或场景',
      realm: '身份、阶段或当前状态',
      inventory: '随身物件、线索或信物',
      statusEffects: '身心状态',
      recentEvents: '刚发生的关键经历',
      keyRelationships: '与他人的当前关系变化',
      notes: '其他需要记住的细节',
    },
    aiPresets: BASE_PRESETS,
    goalDoneMessage: '今天写下了 {n} 字，辛苦了，记得喝口水。',
  },
  xianxia: {
    id: 'xianxia',
    label: '玄幻 / 仙侠 / 奇幻',
    stateLabels: BASE_STATE_LABELS,
    statePlaceholders: {
      location: '秘境 / 宗门 / 城池',
      realm: '修为境界、位阶或能力阶段',
      inventory: '法宝、丹药、关键信物',
      statusEffects: '伤势、诅咒、 buff',
      recentEvents: '近期战绩或重要经历',
      keyRelationships: '盟友、敌对或师徒关系',
      notes: '设定与伏笔备注',
    },
    aiPresets: [
      '加强冲突和压迫感',
      '打斗节奏更凌厉，动作更有画面感',
      '减少战力数值说明，用结果体现差距',
      '人物对话更贴合各自性格与口吻',
      '章末留一个悬念钩子',
    ],
    goalDoneMessage: '今日码字 {n} 字达成，功力大进。',
  },
  romance: {
    id: 'romance',
    label: '言情 / 感情向',
    stateLabels: {
      location: '所在场景',
      realm: '感情阶段',
      inventory: '信物 / 礼物',
      statusEffects: '心境 / 情绪',
      recentEvents: '近期互动',
      keyRelationships: '关系温度 / 称呼',
      notes: '心动细节备注',
    },
    statePlaceholders: {
      location: '当前常出现的场景',
      realm: '例如：初识试探 / 暧昧拉扯 / 决裂冷战 / 双向奔赴',
      inventory: '发簪、旧书、未送出的礼物等',
      statusEffects: '此时此刻的情绪与防备心',
      recentEvents: '最近一次让人心动或误会的事件',
      keyRelationships: '双方称呼变化与潜台词',
      notes: '说话习惯、雷点与偏爱',
    },
    aiPresets: [
      '检查这段是否 OOC，保持人设口吻',
      '感情推进更自然细腻，去掉油腻感',
      '增强互动张力与对话里的潜台词',
      '补一点光线、呼吸或小动作的氛围感',
      '收束得克制一点，留出余韵',
    ],
    goalDoneMessage: '今天写下了 {n} 字，故事里的他们又走近了一点。',
  },
  historical: {
    id: 'historical',
    label: '古风 / 群像 / 历史',
    stateLabels: {
      location: '府邸 / 郡县',
      realm: '身份位分',
      inventory: '印信 / 佩饰',
      statusEffects: '处境 / 健康',
      recentEvents: '近期风波',
      keyRelationships: '派系 / 称谓',
      notes: '礼仪与人情备注',
    },
    statePlaceholders: {
      location: '所在宅院、州郡或营帐',
      realm: '官职、爵位、家世或门第',
      inventory: '令牌、书信、嫁妆或旧物',
      statusEffects: '受宠、禁足、旧疾等处境',
      recentEvents: '刚经历的朝堂或宅门风波',
      keyRelationships: '立场阵营、尊卑称谓变化',
      notes: '避讳、口音与仪态细节',
    },
    aiPresets: [
      '检查称谓礼仪与时代用语是否出戏',
      '让语言更克制含蓄，有古风质感',
      '理清群像人物各自立场与说话分寸',
      '加强对话中的机锋与潜台词',
      '补一些器物、衣冠与季节细节',
    ],
    goalDoneMessage: '今日成文 {n} 字，笔墨渐入佳境。',
  },
  mystery: {
    id: 'mystery',
    label: '悬疑 / 推理 / 惊悚',
    stateLabels: {
      location: '最后出现地点',
      realm: '嫌疑 / 身份',
      inventory: '证物 / 随身物',
      statusEffects: '精神 / 伤痕',
      recentEvents: '不在场 / 关键行动',
      keyRelationships: '利益 / 恩怨',
      notes: '线索与疑点',
    },
    statePlaceholders: {
      location: '案发前后出现的位置',
      realm: '例如：目击者 / 重点嫌疑人 / 知情人 / 调查者',
      inventory: '钥匙、车票、录音、伤口等物证',
      statusEffects: '焦虑、隐瞒、受伤或失眠状态',
      recentEvents: '时间线上已确认的行动',
      keyRelationships: '与死者或其他人的隐秘关联',
      notes: '尚未揭晓的矛盾点',
    },
    aiPresets: [
      '检查线索铺垫是否公平、逻辑是否自洽',
      '控制信息释放节奏，不要过早摊牌',
      '增强环境压迫感与微妙的不安',
      '删掉直白的心理说明，用反常动作暗示',
      '章末收在一个耐人寻味的细节上',
    ],
    goalDoneMessage: '今天推进了 {n} 字，真相更近一步了。',
  },
  literary: {
    id: 'literary',
    label: '现实 / 文艺 / 治愈',
    stateLabels: {
      location: '生活城市 / 空间',
      realm: '人生阶段',
      inventory: '常伴物件',
      statusEffects: '当下心境',
      recentEvents: '生活变故',
      keyRelationships: '重要羁绊',
      notes: '生活细节备注',
    },
    statePlaceholders: {
      location: '租住的小屋、海边小城等',
      realm: '例如：刚毕业 / 独居过渡期 / 返乡休整',
      inventory: '旧相机、笔记本、常去的店',
      statusEffects: '疲惫、释然、悄悄期待',
      recentEvents: '触动内心的日常片段',
      keyRelationships: '家人、旧友、恋人之间的距离',
      notes: '气味、口头禅与记忆锚点',
    },
    aiPresets: [
      '打磨句子韵律，去掉多余的形容词',
      '多用具体感官细节，少直接抒情',
      '让人物对话更像真实生活里的停顿与回避',
      '留出呼吸感与适当的留白',
      '保持克制温暖，不要强行煽情',
    ],
    goalDoneMessage: '今天安安静静写下了 {n} 字，辛苦了。',
  },
})

const DETECT_RULES = [
  ['romance', /言情|耽美|百合|纯爱|甜宠|虐恋|婚恋|现言|古言|恋爱|青春|校园|穿书|情感|女频/],
  ['historical', /古风|宫斗|宅斗|权谋|历史|架空|朝堂|种田|群像|民国|武侠/],
  ['mystery', /悬疑|推理|刑侦|惊悚|灵异|无限|侦探|犯罪|怪谈|心理/],
  ['literary', /现实|文艺|散文|治愈|日常|都市生活|纪实|家庭|成长|职场/],
  ['xianxia', /玄幻|仙侠|修仙|修真|奇幻|西幻|异能|科幻|末世|魔幻|网游|系统|诸天/],
]

const EXPERIMENTAL_RE = /自由|原创|实验|意识流|超现实|荒诞|跨类型|混合|寓言|哲学|赛博|后现代|无类型|脑洞|梦境|怪诞|反套路/

/** Return a gentle suggestion when auto-detection sees a genre keyword without forcing templates. */
export function detectGenreSuggestion(novelGenre = '') {
  const g = String(novelGenre ?? '').trim()
  if (!g) return null
  const hits = DETECT_RULES.filter(([, re]) => re.test(g)).map(([id]) => id)
  if (!hits.length) return null
  const isHybrid = hits.length > 1 || EXPERIMENTAL_RE.test(g)
  const first = GENRE_PROFILES[hits[0]]
  return {
    id: first.id,
    label: first.label,
    hybrid: isHybrid,
    matched: hits.map(id => GENRE_PROFILES[id]?.label || id),
  }
}

export function detectGenreProfileId(novelGenre = '') {
  const g = String(novelGenre ?? '').trim()
  if (!g) return 'general'
  if (EXPERIMENTAL_RE.test(g)) return 'freeform'
  const hits = DETECT_RULES.filter(([, re]) => re.test(g)).map(([id]) => id)
  // Hybrid genres (e.g. "赛博志怪言情") default to freeform instead of hijacking into one narrow bucket.
  if (hits.length > 1) return 'freeform'
  if (hits.length === 1) return hits[0]
  return 'general'
}

export function resolveGenreProfile(overrideId = 'auto', novelGenre = '', customStateLabels = null) {
  const key = overrideId && overrideId !== 'auto' && GENRE_PROFILES[overrideId]
    ? overrideId
    : detectGenreProfileId(novelGenre)
  const base = GENRE_PROFILES[key] ?? GENRE_PROFILES.general
  if (customStateLabels && typeof customStateLabels === 'object' && Object.keys(customStateLabels).length > 0) {
    return {
      ...base,
      stateLabels: { ...base.stateLabels, ...customStateLabels },
    }
  }
  return base
}

export function moodById(id) {
  return MOOD_OPTIONS.find(m => m.id === id) ?? null
}
