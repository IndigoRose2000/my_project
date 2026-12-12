/**
 * 职业特性的「分支选项」识别（不含子职选择）
 *
 * 有些职业特性会让玩家在建卡时做一次固定范围的选择，例如：
 *   · 法师「奥术传承」——八大学派选一
 *   · 吟游诗人 / 游荡者 / 游侠「专精」——选两（四）项已熟练的技能
 *   · 战士 / 圣武士 / 游侠「战斗风格」——从风格列表里选一
 *   · 术士「超魔法」——选二
 * 这里把这些「选项集合 + 需要选几项」从特性原文里识别出来，供列表页挂下拉选择。
 *
 * 识别顺序：手工补充表 → 项目符号列表（·名称 English——说明）→ 技能类 →
 *           正文枚举（从 A、B、C 中选择其一 / …：A、B、C）→ 段落小标题（2024 版「名称 English。」）
 * 识别不出可信选项时返回 null（宁可不给下拉，也不给错选项）。
 */

var SKF = require('../data/skillFeatData')
var FT = require('./featureText')

/* ------------------------------------------------------------------ *
 * 手工补充：选项不在正文里（在表格 / 另章）或正文表述无法自动拆分的
 * ------------------------------------------------------------------ */

var CURATED = [
  {
    ed: '2014', cls: '术士', sub: '龙族血脉', name: '巨龙先祖',
    title: '选择先祖',
    options: [
      { name: '黑', en: 'Black', desc: '强酸 · 5×30 尺线状' },
      { name: '蓝', en: 'Blue', desc: '闪电 · 5×30 尺线状' },
      { name: '青铜', en: 'Bronze', desc: '闪电 · 5×30 尺线状' },
      { name: '黄铜', en: 'Brass', desc: '火焰 · 5×30 尺线状' },
      { name: '赤铜', en: 'Copper', desc: '强酸 · 5×30 尺线状' },
      { name: '金', en: 'Gold', desc: '火焰 · 15 尺锥状' },
      { name: '绿', en: 'Green', desc: '毒素 · 15 尺锥状' },
      { name: '红', en: 'Red', desc: '火焰 · 15 尺锥状' },
      { name: '银', en: 'Silver', desc: '寒冷 · 15 尺锥状' },
      { name: '白', en: 'White', desc: '寒冷 · 15 尺锥状' }
    ]
  },
  {
    ed: '2014', cls: '野蛮人', sub: '图腾武者道途', name: '图腾精魄',
    title: '选择图腾精魄',
    note: '麋鹿、虎 出自《剑湾冒险者指南》',
    options: [
      { name: '熊', en: 'Bear', desc: '狂暴时对除心灵外所有伤害具有抗性' },
      { name: '雕', en: 'Eagle', desc: '狂暴时借机攻击对你劣势，附赠动作可疾走' },
      { name: '狼', en: 'Wolf', desc: '狂暴时盟友对距你 5 尺内敌人攻击有优势' },
      { name: '麋鹿', en: 'Elk', desc: '狂暴时速度提升 15 尺' },
      { name: '虎', en: 'Tiger', desc: '狂暴时跳跃距离增加、可额外跳 20 尺' }
    ]
  },
  {
    ed: '2014', cls: '法师', sub: '变化学派', name: '变化师之石',
    title: '选择效应',
    options: [
      { name: '黑暗视觉', en: 'Darkvision', desc: '持有者获得 60 尺黑暗视觉' },
      { name: '速度提升', en: 'Speed', desc: '未处于重载时速度提升 10 尺' },
      { name: '体质豁免熟练', en: 'Constitution', desc: '持有者具有体质豁免检定的熟练' },
      { name: '伤害抗性', en: 'Resistance', desc: '从强酸、寒冷、闪电、火焰、雷鸣中选一种获得抗性' }
    ]
  },
  {
    ed: '2024', cls: '术士', sub: '', name: '超魔法',
    title: '选择超魔法',
    // 2 级选 2 个；10 / 17 级各再获得 2 个
    tiers: [[2, 2], [10, 4], [17, 6]],
    options: [
      { name: '谨慎施法', en: 'Careful Spell', desc: '1 点 · 豁免成功的目标不受伤害' },
      { name: '远距施法', en: 'Distant Spell', desc: '1 点 · 距离翻倍，或触及法术变为 30 尺' },
      { name: '强化施法', en: 'Empowered Spell', desc: '1 点 · 重掷至多等同于魅力调整值的伤害骰' },
      { name: '延效施法', en: 'Extended Spell', desc: '1 点 · 持续时间翻倍（至多 24 小时）' },
      { name: '升阶施法', en: 'Heightened Spell', desc: '2 点 · 一个目标对本次法术的豁免具有劣势' },
      { name: '快速施法', en: 'Quickened Spell', desc: '2 点 · 施法时间从动作改为附赠动作' },
      { name: '追踪施法', en: 'Seeking Spell', desc: '1 点 · 攻击失手时可重掷攻击检定' },
      { name: '精妙施法', en: 'Subtle Spell', desc: '1 点 · 无需言语与姿势成分' },
      { name: '转化施法', en: 'Transmuted Spell', desc: '1 点 · 把伤害类型换为强酸/寒冷/火焰/闪电/毒素/雷鸣' },
      { name: '双生施法', en: 'Twinned Spell', desc: '1 点 · 单体法术可额外指定一个目标' }
    ]
  }
]

/** 同职业下「另一个特性的选项可以沿用」（如勇士的额外战斗风格） */
var INHERIT = [
  { test: /额外.*战斗风格|再选.*战斗风格/, from: '战斗风格' }
]

/** 自身是「分项说明」而非分支选择的特性名（施法 / 契约魔法等，靠正文另判） */
var SKIP_NAME = /^(施法|契约魔法|魔法$)/

/**
 * 强选择信号：正文明确说「从这里挑几个」。
 * 只认这些说法，避免把「获得以下增益：A…B…」这类并列能力误判成选项。
 */
var STRONG = /(选择|选取|挑选)[^。；]{0,10}其[一二三]|(选择|选取|挑选)(一|两|二|三)(项|个|种|道)|一个你选择的|(从|在)(以下|下列|下述)[^。；]{0,10}(选择|选取|挑选)|自选其[一二三]/

/** 技能类可以只说「获得两项…的专精」，不必出现「选择两项」 */
var STRONG_SKILL = /(获得|取得|分配)(一|两|二|三)(项|个)/

/** 每次使用时才做的选择（不是建卡时定下来的分支），不给下拉 */
var PER_USE = /每次[^。；]{0,16}(选择|选取)|每当你[^。；]{0,16}(选择|选取)|每(消耗|使用)[^。；]{0,20}(选择|选取)|以一个(附赠动作|魔法动作|动作|反应)[^。；]{0,24}(选择|选取)|(选择|选取)[^。；]{0,10}(来使用|使用它|生效)/

/** 选项全是伤害类型 → 多半是「每次使用时选一种伤害」，不是固定分支 */
var DAMAGE_TYPES = ['强酸', '寒冷', '火焰', '闪电', '雷鸣', '毒素', '暗蚀', '光耀', '力场', '心灵', '挥砍', '穿刺', '钝击', '冷冻', '酸']

function curatedOf(input) {
  for (var i = 0; i < CURATED.length; i++) {
    var c = CURATED[i]
    if (c.ed !== input.edition) continue
    if (c.cls !== input.cls) continue
    if (c.name !== input.name) continue
    if ((c.sub || '') !== (input.sub || '')) continue
    return c
  }
  return null
}

/* ------------------------------------------------------------------ *
 * 文本工具
 * ------------------------------------------------------------------ */

function tidy(s) {
  return String(s || '')
    .replace(/[（(][^）)]{0,60}[）)]/g, ' ')
    .replace(/\b[A-Za-z][A-Za-z'’.\-\s]*/g, ' ')
    .replace(/^[、，,。；;：:\s·•]+|[、，,。；;：:\s·•]+$/g, '')
    .replace(/\s+/g, '')
    .trim()
}

function isZhToken(s) {
  return /^[\u4e00-\u9fa5·]{1,10}$/.test(s)
}

/** 把「A、B、C 或 D」拆成词条；含英文/数字/长句的词条丢弃 */
function splitTokens(list) {
  var raw = String(list || '').split(/[、，,]|或者|或|以及|和|及/)
  var out = []
  var drop = 0
  for (var i = 0; i < raw.length; i++) {
    var t = tidy(raw[i])
    if (!t) continue
    if (isZhToken(t)) out.push(t)
    else drop++
  }
  if (drop > out.length) return []
  return out
}

/** 需要选几项：优先「选择其一 / 选择其二」，其次「选择两项 / 获得两项」 */
function countOf(text) {
  var t = String(text || '')
  var m = t.match(/(?:选择|自选|选取)其(一|二|三|两)/)
  if (m) return m[1] === '一' ? 1 : (m[1] === '三' ? 3 : 2)
  m = t.match(/(?:选择|选取)(一|两|二|三|四)(项|个|道|种)/)
  if (m) return m[1] === '一' ? 1 : (m[1] === '两' || m[1] === '二' ? 2 : (m[1] === '三' ? 3 : 4))
  m = t.match(/(两|二)(项|个|道)/)
  if (m) return 2
  return 1
}

/* ------------------------------------------------------------------ *
 * A. 项目符号列表：·名称 English——说明；·名称 English——说明
 * ------------------------------------------------------------------ */

function parseBullets(desc) {
  if (desc.indexOf('·') < 0 && desc.indexOf('•') < 0) return null
  var segs = String(desc).split(/[·•]/).slice(1)
  var options = []
  for (var i = 0; i < segs.length; i++) {
    var seg = segs[i].replace(/^[\s、，,]+/, '').replace(/[；;\s]+$/, '').trim()
    if (!seg) continue
    var dash = seg.indexOf('——')
    var head = dash > 0 ? seg.slice(0, dash) : ''
    var body = dash > 0 ? seg.slice(dash + 2) : ''
    if (!head) continue // 无「——」的多半是并列增益说明，不是选项名
    var cost = ''
    var cm = head.match(/[（(]([^）)]{1,12})[）)]\s*$/)
    if (cm) { cost = cm[1]; head = head.replace(/[（(][^）)]{1,12}[）)]\s*$/, '') }
    var mm = head.match(/^([\u4e00-\u9fa5·]+)\s*(.*)$/)
    if (!mm) continue
    options.push({
      name: mm[1],
      en: (mm[2] || '').trim(),
      desc: (cost ? '(' + cost + ') ' : '') + body.replace(/[；;\s]+$/, '').trim()
    })
  }
  return options.length >= 2 ? options : null
}

/* ------------------------------------------------------------------ *
 * B. 技能类：选择两（一）项(已熟练的)技能 / 技能熟练项
 * ------------------------------------------------------------------ */

var SKILL_CUE = /技能熟练项|技能的专精|技能(?:上)?的专精|项技能|个技能/

function skillOptions(desc, ctx) {
  var prof = (ctx && ctx.proficient) || []
  var known = {}
  SKF.skills.forEach(function (s) { known[s.name] = s })
  // 正文里点名的技能（「从以下技能中选择两项：奥秘、历史、自然、宗教」）
  var named = []
  var m = String(desc).match(/[：:]([^。；]{4,80})/)
  if (m) {
    splitTokens(m[1]).forEach(function (t) {
      if (known[t] && named.indexOf(t) < 0) named.push(t)
    })
  }
  var pool = named.length >= 2 ? SKF.skills.filter(function (s) { return named.indexOf(s.name) >= 0 }) : SKF.skills
  var out = pool.map(function (s) {
    var ok = prof.indexOf(s.name) >= 0
    return {
      name: s.name,
      en: s.nameEn,
      desc: s.attr + ' · ' + (ok ? '已熟练' : '未熟练'),
      off: !ok
    }
  })
  // 已熟练的排前面，方便挑选
  out.sort(function (a, b) {
    if (!!a.off === !!b.off) return 0
    return a.off ? 1 : -1
  })
  return out
}

/* ------------------------------------------------------------------ *
 * C. 正文枚举：从 A、B、C 中选择其一 / ……：A、B、C
 * ------------------------------------------------------------------ */

function parseInline(desc) {
  var text = String(desc)
  var list = null
  var m = text.match(/从([^。；]{2,90}?)(?:各[^、，。；]{0,6})?中(?:选择|选取|挑选)/)
  if (m && !/下列|以下|下述|这些/.test(m[1])) list = m[1]
  if (!list) {
    // 「选择一种偏爱地形：极地、海岸…」「从下列种类中选择其一作为宿敌：异怪、野兽…」
    var m2 = text.match(/(?:选择|选取|挑选)[^。；：]{0,40}[：:]([^。；]{2,120})/)
    if (m2) list = m2[1]
  }
  if (!list) return null
  list = list.replace(/(?:以及|等等|等)$/, '').replace(/各[^、，。；]{0,6}$/, '')
  // 「，并依此获得…」这类补充说明截掉
  list = list.split(/[，,]\s*(?:并|则|而|也|且)/)[0]
  var names = splitTokens(list)
  if (names.length < 2 || names.length > 24) return null
  return names.map(function (n) { return { name: n, en: '', desc: '' } })
}

/* ------------------------------------------------------------------ *
 * D. 2024 版段落小标题：名称 English。说明 名称 English。说明
 * ------------------------------------------------------------------ */

var BOX_BLACK = /^(戏法|法术位|准备法术|已知法术|施法属性|法器|仪式|法术豁免|法术攻击|环阶|戏法 Cantrips)/

function parseBoxes(desc, ctx) {
  var blocks = FT.buildBlocks(desc)
  var boxes = (blocks || []).filter(function (b) { return b.t === 'box' })
  if (boxes.length < 2 || boxes.length > 12) return null
  var options = []
  for (var i = 0; i < boxes.length; i++) {
    var h = boxes[i].h || ''
    if (BOX_BLACK.test(h)) return null
    var mm = h.match(/^([\u4e00-\u9fa5][^A-Za-z]{0,10}?)\s*([A-Za-z][A-Za-z'’.\-\s]*)?$/)
    if (!mm) return null
    options.push({
      name: mm[1].trim(),
      en: (mm[2] || '').trim(),
      desc: String(boxes[i].x || '').replace(/[。；]$/, '').slice(0, 70)
    })
  }
  return options
}

/* ------------------------------------------------------------------ *
 * 主入口
 * ------------------------------------------------------------------ */

/**
 * @param {Object} input
 *   edition  '2014' | '2024'
 *   cls      职业名
 *   sub      子职名（本职特性传 ''）
 *   name     特性名
 *   desc     特性原文
 *   lv       获得等级
 *   lvs      同名特性出现的全部等级（合并后）
 *   level    当前该职业等级（用于按等级递增的情况）
 *   proficient 已熟练技能名数组
 *   siblings 同职业其它特性（用于选项沿用；可选）
 *   subclasses 该职业的子职名列表（用于识别「这个特性就是选子职」；可选）
 * @return {null|{mode,count,title,note,options,bound}}
 */
function parsePick(input) {
  if (!input) return null
  var desc = String(input.desc || '')
  var allDesc = String(input.allDesc || input.desc || '')
  var name = String(input.name || '')
  if (!desc || !name) return null
  if (SKIP_NAME.test(name)) return null
  // 施法类特性的「戏法 / 法术位 / 准备法术」是分项说明，不是分支
  if (/施法规则见第|施法规则见/.test(desc)) return null
  // 「每次使用时再选」的特性不是建卡分支
  if (PER_USE.test(allDesc.split(/[·•]/)[0])) return null

  var curated = curatedOf(input)
  if (curated) return finalize(curated.options, curated, input)

  // 项目符号：正文先说「从下列选项中选择其一」，再用 · 列条目
  var bulletText = desc.split(/[·•]/)[0]
  if (STRONG.test(bulletText)) {
    var bulletOpts = parseBullets(desc)
    if (bulletOpts) return finalize(bulletOpts, { title: '选择一项', head: bulletText }, input)
  }

  var isSkill = SKILL_CUE.test(allDesc)
  if (!STRONG.test(allDesc) && !(isSkill && STRONG_SKILL.test(allDesc))) return null

  if (isSkill) {
    var so = skillOptions(desc, input)
    if (so && so.length >= 2) return finalize(so, { title: '选择技能' }, input)
  }

  var inline = parseInline(desc)
  if (inline) return finalize(inline, { title: '选择一项', head: desc.split(/[：:]/)[0] }, input)

  var boxed = parseBoxes(desc, input)
  if (boxed) return finalize(boxed, { title: '选择一项' }, input)

  // 沿用同类特性的选项（勇士「额外战斗风格」等）
  var sib = inheritFrom(input)
  if (sib) return sib

  return null
}

function inheritFrom(input) {
  var sibs = input.siblings || []
  for (var i = 0; i < INHERIT.length; i++) {
    if (!INHERIT[i].test.test(input.name)) continue
    for (var j = 0; j < sibs.length; j++) {
      if (sibs[j].name !== INHERIT[i].from) continue
      var got = parsePick({
        edition: input.edition, cls: input.cls, sub: input.sub,
        name: sibs[j].name, desc: sibs[j].desc, lv: sibs[j].lv, lvs: [sibs[j].lv]
      })
      if (got) {
        got.title = '选择' + (got.title.replace(/^选择/, '') || '一项')
        got.inherited = true
        return got
      }
    }
  }
  return null
}

function finalize(options, cfg, input) {
  options = dedupe(options)
  if (!options || options.length < 2) return null
  // 全是伤害类型 → 「每次使用时选一种伤害」这类，不是建卡分支
  if (options.every(function (o) { return DAMAGE_TYPES.indexOf(o.name) >= 0 })) return null

  // 这个特性就是「选子职」的另一说法（奥术传承 / 宗派 / 神圣领域…）→ 交给子职选择，避免两处各记一份
  var subs = bindSubclass(options, input.subclasses)
  if (subs) {
    return {
      mode: 'single',
      count: 1,
      title: '选择子职',
      note: '',
      bound: 'subclass',
      options: subs.map(function (s) { return { name: s, en: '', desc: '' } })
    }
  }

  var count = 1
  var curLv = Number(input.level) || Number(input.lv) || 1
  if (cfg.tiers && cfg.tiers.length) {
    cfg.tiers.forEach(function (t) { if (curLv >= t[0]) count = t[1] })
  } else if (cfg.count) {
    count = cfg.count
  } else {
    var text = String(input.allDesc || input.desc || '')
    count = countOf(cfg.head || input.allDesc || input.desc)
    var lvs = input.lvs || []
    if (count > 1) {
      if (lvs.length > 1) {
        // 同名特性在多个等级重复获得：正文写「再选择另外 N 项」按 N 递增，否则按基础名额再给一份；
        // 只统计该职业当前已达到的等级（3 级时只选 2 项，10 级才有 4 项）
        var reached = 0
        lvs.forEach(function (v) { if (!(Number(v) > curLv)) reached++ })
        if (reached > 1) count = count + (extraOf(text) || count) * (reached - 1)
      } else {
        // 单条特性：正文写「到达 X 级时再获得 N 项」，等级够了才计入
        count += tierExtra(text, curLv)
      }
    }
  }
  if (count > options.length) count = options.length
  return {
    mode: count > 1 ? 'multi' : 'single',
    count: count,
    title: cfg.title || '选择一项',
    note: cfg.note || '',
    options: options
  }
}

var NUM_ZH = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4 }

/** 正文里「再选择另外两项」的 N */
function extraOf(text) {
  var m = String(text || '').match(/(?:再|另|额外)[^。；]{0,8}(?:获得|选择|习得)(?:另外|其)?([一两二三四])(?:项|个|道|种)?/)
  return m ? NUM_ZH[m[1]] || 0 : 0
}

/** 正文里「到达 X 级时再获得 N 项」，只累计当前等级已达成的 */
function tierExtra(text, level) {
  var re = /(\d{1,2})\s*级(?:时|后)?[，,]?\s*你?(?:再|另|额外)[^。；]{0,8}(?:获得|选择|习得)(?:另外|其)?([一两二三四])(?:项|个|道|种)?/g
  var sum = 0
  var m
  while ((m = re.exec(String(text || '')))) {
    if (Number(m[1]) <= level) sum += NUM_ZH[m[2]] || 0
  }
  return sum
}

/** 选项重名去重（少数特性把同一段说明拆成重复小标题） */function dedupe(options) {
  var seen = {}
  var out = []
  for (var i = 0; i < options.length; i++) {
    var o = options[i]
    var k = o.name
    if (!k || seen[k]) continue
    seen[k] = 1
    out.push(o)
  }
  return out
}

/** 选项名与子职名对得上（含「防护」↔「防护学派」这种包含关系）时判定为「就是选子职」 */
function bindSubclass(options, subs) {
  if (!subs || !subs.length) return null
  var hit = []
  options.forEach(function (o) {
    for (var i = 0; i < subs.length; i++) {
      var s = subs[i]
      if (!s) continue
      if (s === o.name || s.indexOf(o.name) >= 0 || o.name.indexOf(s) >= 0) {
        if (hit.indexOf(s) < 0) hit.push(s)
        return
      }
    }
  })
  if (hit.length < 2) return null
  if (hit.length / subs.length < 0.6) return null
  return subs.filter(function (s) { return hit.indexOf(s) >= 0 })
}

/* ------------------------------------------------------------------ *
 * 选择结果的读写（兼容旧存档里的字符串）
 * ------------------------------------------------------------------ */

function pickedOf(v) {
  if (!v) return []
  if (Array.isArray(v)) return v.filter(function (x) { return typeof x === 'string' && x })
  if (typeof v === 'string') return [v]
  return []
}

/** 行内展示文案：已选 → 「已选：防御」；未选 → 「待选 2 项（共 10 项）」 */
function textOf(pick, picked) {
  var arr = pickedOf(picked)
  var n = pick.count || 1
  if (!arr.length) {
    return n > 1
      ? '待选 ' + n + ' 项 · 共 ' + pick.options.length + ' 项可选'
      : '点击选择 · 共 ' + pick.options.length + ' 项'
  }
  var body = arr.join('、')
  if (n > 1) return '已选 ' + arr.length + '/' + n + '：' + body
  return '已选：' + body
}

module.exports = {
  parsePick: parsePick,
  pickedOf: pickedOf,
  textOf: textOf,
  countOf: countOf,
  /* 手工补充的分支表（数据导出 / 排查用） */
  curatedList: function () { return CURATED }
}
