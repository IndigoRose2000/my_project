/**
 * 法术查询服务（纯逻辑，不依赖页面 / 不涉及 UI）
 *
 * 设计要点：
 *  - 数据是只读静态参考数据，全部驻留内存，无异步、无网络、无数据库；
 *  - 建一次倒排所需的轻量索引（小写文本、职业/伤害类型数组），之后每次查询只是数组遍历；
 *  - 检索为「空格分词的 AND 语义」：所有词都要命中，按命中位置加权累加排序。
 */

var DATA = require('../data/spells.js')
var META = require('../data/meta.js')
var DATA_DLC = require('../data/spellsDlc.js')

var FIELD_LABELS = {
  level: '环位',
  name: '法术名称',
  nameEn: '英文名',
  school: '学派',
  castTime: '施法时间',
  range: '施法距离',
  components: '法术成分',
  duration: '持续时间',
  damageType: '伤害类型',
  damage: '法术伤害',
  area: '法术范围',
  save: '豁免',
  upgrade: '升级强化',
  upcast: '升环施法效应',
  desc: '描述',
  classes: '职业'
}

// 详情页字段分组顺序
var DETAIL_GROUPS = [
  { title: '基本信息', fields: ['level', 'school', 'castTime', 'range', 'components', 'duration', 'classes'] },
  { title: '战斗数据', fields: ['damageType', 'damage', 'area', 'save'] },
  { title: '升环', fields: ['upgrade', 'upcast'] },
  { title: '描述', fields: ['desc'] }
]

var SORTS = ['relevance', 'level', 'school', 'name', 'nameEn']

/** 可筛选的类目。UI 上最多同时使用 3 个，且不可重复。 */
var CATEGORIES = [
  { key: 'level', label: '环位' },
  { key: 'school', label: '学派' },
  { key: 'classes', label: '职业' },
  { key: 'ritual', label: '仪式' },
  { key: 'damageType', label: '伤害类型' }
]

var RING_CN = '一二三四五六七八九'

function lower(s) {
  return (s || '').toLowerCase()
}

function tokenize(keyword) {
  return lower(keyword).split(/\s+/).filter(function (t) { return !!t })
}

function splitList(s) {
  return (s || '').split(/[、,，/\s]+/).filter(function (t) { return !!t })
}

function levelLabel(num) {
  if (num === 0) return '戏法'
  if (num >= 1 && num <= 9) return RING_CN.charAt(num - 1) + '环'
  return ''
}

/* ------------------------------------------------------------------ *
 * 索引构建（模块加载时执行一次）
 * ------------------------------------------------------------------ */

var BY_ID = {}
var BY_KEY = {}

var SCHOOL_PY = META.schoolPinyin || {}

var DOCS = DATA.spells.map(function (sp) {
  var cands = []
  ;['2024', '2014'].forEach(function (ed) {
    var rec = sp.editions[ed]
    if (!rec) return
    cands.push({
      edition: ed,
      rec: rec,
      nameLower: lower(rec.name),
      schoolLower: lower(rec.school),
      schoolPy: SCHOOL_PY[rec.school] || lower(rec.school),
      classesArr: splitList(rec.classes),
      classLower: lower(rec.classes),
      damageTypeLower: lower(rec.damageType),
      damageLower: lower(rec.damage),
      areaLower: lower(rec.area),
      saveLower: lower(rec.save),
      descLower: lower(rec.desc)
    })
  })

  var doc = {
    id: sp.id,
    key: sp.key,
    name: sp.name,
    nameEn: sp.nameEn,
    py: sp.py || lower(sp.name),
    nameLower: lower(sp.name),
    nameEnLower: lower(sp.nameEn),
    cands: cands,
    editionSet: cands.map(function (c) { return c.edition }),
    // 不区分版本的合并字段，用于列表聚合展示
    levelMin: cands.reduce(function (m, c) {
      var n = c.rec.levelNum
      return (n !== null && n < m) ? n : m
    }, 99),
    // 核心法术：source='core'，不参与 DLC 勾选（始终显示）
    source: 'core',
    dlcSet: []
  }
  BY_ID[sp.id] = doc
  BY_KEY[sp.key] = doc
  return doc
})

/* ------------------------------------------------------------------ *
 * DLC 法术索引（模块加载时执行一次）
 *   - 每个 DLC 法术只有一个 'base' 候选，不区分 2014/2024；
 *   - editionSet 用 'base' 标记，详情与列表据此识别来源；
 *   - 默认不进入检索结果，只有 search 显式传入 dlcs 才纳入。
 * ------------------------------------------------------------------ */

var DLC_DOCS = DATA_DLC.spells.map(function (sp) {
  var rec = sp.editions.base
  var cand = {
    edition: 'base',
    rec: rec,
    nameLower: lower(rec.name),
    schoolLower: lower(rec.school),
    schoolPy: SCHOOL_PY[rec.school] || lower(rec.school),
    classesArr: splitList(rec.classes),
    classLower: lower(rec.classes),
    damageTypeLower: lower(rec.damageType),
    damageLower: lower(rec.damage),
    areaLower: lower(rec.area),
    saveLower: lower(rec.save),
    descLower: lower(rec.desc)
  }
  var doc = {
    id: sp.id,
    key: sp.key,
    name: sp.name,
    nameEn: sp.nameEn,
    py: sp.py || lower(sp.name),
    nameLower: lower(sp.name),
    nameEnLower: lower(sp.nameEn),
    cands: [cand],
    editionSet: ['base'],
    levelMin: parseInt(rec.levelNum, 10) || 0,
    source: 'dlc',
    dlc: sp.dlc,
    dlcName: sp.dlcName,
    dlcSet: sp.dlcSet || [sp.dlc]
  }
  BY_ID[sp.id] = doc
  BY_KEY[sp.key] = doc
  return doc
})

// DLC 选项元数据（供页面构建下拉菜单）
var DLC_LIST = (DATA_DLC.dlcs || []).map(function (d) {
  return { code: d.code, name: d.name }
})

// 所有文档：核心 + DLC。检索时按 dlcs 参数决定是否纳入 DLC 部分。
var ALL_DOCS = DOCS.concat(DLC_DOCS)

/* ------------------------------------------------------------------ *
 * 打分
 * ------------------------------------------------------------------ */

var W = {
  nameExact: 1000,
  namePrefix: 800,
  nameContains: 650,
  enExact: 900,
  enPrefix: 700,
  enContains: 550,
  school: 300,
  classes: 280,
  damageType: 240,
  area: 180,
  save: 160,
  desc: 120
}

function scoreTerm(doc, cand, t) {
  if (doc.nameLower === t) return W.nameExact
  if (doc.nameLower.indexOf(t) === 0) return W.namePrefix
  if (doc.nameLower.indexOf(t) > -1) return W.nameContains
  if (cand.nameLower === t) return W.nameExact
  if (cand.nameLower.indexOf(t) === 0) return W.namePrefix
  if (cand.nameLower.indexOf(t) > -1) return W.nameContains
  if (doc.nameEnLower === t) return W.enExact
  if (doc.nameEnLower.indexOf(t) === 0) return W.enPrefix
  if (doc.nameEnLower.indexOf(t) > -1) return W.enContains
  if (cand.schoolLower === t) return W.school
  if (cand.classesArr.indexOf(t) > -1) return W.classes
  if (cand.damageTypeLower.indexOf(t) > -1) return W.damageType
  if (cand.areaLower.indexOf(t) > -1) return W.area
  if (cand.saveLower.indexOf(t) > -1) return W.save
  if (cand.descLower.indexOf(t) > -1) return W.desc
  return 0
}

/* ------------------------------------------------------------------ *
 * 筛选
 * ------------------------------------------------------------------ */

function matchFilters(cand, f) {
  var r = cand.rec
  if (f.levels && f.levels.length && f.levels.indexOf(r.levelNum) < 0) return false
  if (f.schools && f.schools.length && f.schools.indexOf(r.school) < 0) return false
  if (f.classes && f.classes.length) {
    var hit = false
    for (var i = 0; i < f.classes.length; i++) {
      if (cand.classesArr.indexOf(f.classes[i]) > -1) { hit = true; break }
    }
    if (!hit) return false
  }
  if (f.damageTypes && f.damageTypes.length) {
    var hitD = false
    for (var j = 0; j < f.damageTypes.length; j++) {
      if (cand.damageTypeLower.indexOf(lower(f.damageTypes[j])) > -1) { hitD = true; break }
    }
    if (!hitD) return false
  }
  if (f.ritual === true && !r.isRitual) return false
  if (f.ritual === false && r.isRitual) return false
  if (f.hasDamage === true && !r.damage) return false
  if (f.hasDamage === false && r.damage) return false
  if (f.concentration === true && !r.isConcentration) return false
  if (f.concentration === false && r.isConcentration) return false
  return true
}

/* ------------------------------------------------------------------ *
 * 列表项投影（轻量，不含描述全文）
 * ------------------------------------------------------------------ */

function toListItem(doc, cand) {
  var r = cand.rec
  return {
    id: doc.id,
    key: doc.key,
    name: r.name,
    nameEn: doc.nameEn,
    edition: cand.edition,
    editions: doc.editionSet,
    level: r.level,
    levelNum: r.levelNum,
    levelLabel: levelLabel(r.levelNum),
    school: r.school,
    classes: r.classes,
    isRitual: r.isRitual,
    isConcentration: r.isConcentration,
    castTime: r.castTime,
    range: r.range,
    duration: r.duration,
    damageType: r.damageType,
    damage: r.damage,
    save: r.save,
    // 来源标识：核心法术为 'core'；DLC 法术为对应代号与书名
    source: doc.source || 'core',
    dlc: doc.dlc || '',
    dlcName: doc.dlcName || '',
    dlcSet: doc.dlcSet || []
  }
}

/* ------------------------------------------------------------------ *
 * 排序比较
 *   1) 主键 = 所选排序项（学派 / 法术名称按拼音，英文名按字母序）；
 *      选「环位」时跳过本步，直接进第 2 步
 *   2) 组内默认按环位（环位是所有排序的默认组内排序）
 *   3) 同环位再按法术名称拼音，最后用 id 兜底，保证顺序稳定可复现
 * ------------------------------------------------------------------ */

function compareHits(a, b, sort) {
  if (sort === 'relevance' && a.score !== b.score) return b.score - a.score

  if (sort === 'school' && a.cand.schoolPy !== b.cand.schoolPy) {
    return a.cand.schoolPy < b.cand.schoolPy ? -1 : 1
  }
  if (sort === 'name' && a.doc.py !== b.doc.py) {
    return a.doc.py < b.doc.py ? -1 : 1
  }
  if (sort === 'nameEn' && a.doc.nameEnLower !== b.doc.nameEnLower) {
    return a.doc.nameEnLower < b.doc.nameEnLower ? -1 : 1
  }

  if (a.doc.levelMin !== b.doc.levelMin) return a.doc.levelMin - b.doc.levelMin
  if (a.doc.py !== b.doc.py) return a.doc.py < b.doc.py ? -1 : 1
  // id 可能是数字（核心）或字符串（DLC），统一转字符串兜底
  var ai = String(a.doc.id), bi = String(b.doc.id)
  return ai < bi ? -1 : (ai > bi ? 1 : 0)
}

/* ------------------------------------------------------------------ *
 * 对外接口
 * ------------------------------------------------------------------ */

/**
 * 查询法术。
 * @param {Object} opts
 *   keyword       关键词（空格分词，AND 语义）
 *   edition       'all' | '2014' | '2024'，默认 all
 *   levels        环位数字数组（0 = 戏法）
 *   schools       学派数组
 *   classes       职业数组
 *   damageTypes   伤害类型数组
 *   ritual        true 只要仪式 / false 排除仪式 / null 不限
 *   hasDamage     true 只要含伤害 / false 排除 / null 不限
 *   concentration true 只要专注 / null 不限
 *   sort          'relevance' | 'level' | 'school' | 'name' | 'nameEn'
 *   desc          是否倒序（对整个排序结果取反）
 *   ids           只在这些法术 id 中查（收藏夹用；传 [] 表示结果必为空）
 *   dlcs          要纳入的 DLC 代号数组，如 ['XGE','TCE']；
 *                 省略 / 空数组 = 仅核心原版法术（默认，不含任何 DLC）
 *   page          从 1 开始
 *   pageSize      默认 20
 * @returns {{items:Array, total:number, page:number, pageSize:number, hasMore:boolean, keyword:string}}
 */
function search(opts) {
  var o = opts || {}
  var edition = o.edition === '2014' || o.edition === '2024' ? o.edition : 'all'
  var terms = tokenize(o.keyword)
  var ids = Array.isArray(o.ids) ? o.ids : null
  var dlcs = Array.isArray(o.dlcs) ? o.dlcs : []
  var desc = !!o.desc
  var sort = SORTS.indexOf(o.sort) > -1 ? o.sort : (terms.length ? 'relevance' : 'level')
  var page = Math.max(1, parseInt(o.page, 10) || 1)
  var pageSize = Math.max(1, Math.min(500, parseInt(o.pageSize, 10) || 20))

  var filters = {
    levels: o.levels || [],
    schools: o.schools || [],
    classes: o.classes || [],
    damageTypes: o.damageTypes || [],
    ritual: typeof o.ritual === 'boolean' ? o.ritual : null,
    hasDamage: typeof o.hasDamage === 'boolean' ? o.hasDamage : null,
    concentration: typeof o.concentration === 'boolean' ? o.concentration : null
  }

  var hits = []
  for (var i = 0; i < ALL_DOCS.length; i++) {
    var doc = ALL_DOCS[i]
    if (ids && ids.indexOf(doc.id) < 0) continue

    // DLC 门槛：默认排除；只有勾选的 DLC 才纳入。
    // 多来源法术（dlcSet）只要命中任一勾选代号即可。
    if (doc.source === 'dlc') {
      var allowed = false
      for (var d = 0; d < dlcs.length; d++) {
        if (doc.dlcSet.indexOf(dlcs[d]) > -1) { allowed = true; break }
      }
      if (!allowed) continue
    }

    var bestScore = -1
    var bestCand = null

    for (var c = 0; c < doc.cands.length; c++) {
      var cand = doc.cands[c]
      // DLC 法术为 'base'（不分版本）：任何版本选择下都显示；核心法术按版本过滤。
      if (edition !== 'all' && doc.source !== 'dlc' && cand.edition !== edition) continue
      if (!matchFilters(cand, filters)) continue

      var score = 0
      var ok = true
      for (var t = 0; t < terms.length; t++) {
        var s = scoreTerm(doc, cand, terms[t])
        if (!s) { ok = false; break }
        score += s
      }
      if (!ok) continue

      if (score > bestScore) {
        bestScore = score
        bestCand = cand
      }
    }

    if (bestCand) hits.push({ doc: doc, cand: bestCand, score: terms.length ? bestScore : 0 })
  }

  hits.sort(function (a, b) {
    return compareHits(a, b, sort)
  })

  // 倒序：对完整排序结果取反，再分页
  if (desc) hits.reverse()

  var start = (page - 1) * pageSize
  var slice = hits.slice(start, start + pageSize)

  return {
    keyword: o.keyword || '',
    edition: edition,
    dlcs: dlcs,
    sort: sort,
    page: page,
    pageSize: pageSize,
    total: hits.length,
    hasMore: start + slice.length < hits.length,
    items: slice.map(function (h) { return toListItem(h.doc, h.cand) })
  }
}

/**
 * 搜索联想：只匹配名称，返回轻量条目。
 */
function suggest(keyword, limit) {
  var terms = tokenize(keyword)
  if (!terms.length) return []
  var max = limit || 8
  var out = []

  for (var i = 0; i < DOCS.length; i++) {
    var doc = DOCS[i]
    var score = 0
    var ok = true
    for (var t = 0; t < terms.length; t++) {
      var s = scoreTerm(doc, doc.cands[0], terms[t])
      // 联想只要名称命中，描述/字段命中不算
      if (!s || s < W.enContains) { ok = false; break }
      score += s
    }
    if (!ok) continue
    out.push({
      id: doc.id,
      key: doc.key,
      name: doc.name,
      nameEn: doc.nameEn,
      levelLabel: levelLabel(doc.levelMin),
      editions: doc.editionSet,
      score: score
    })
  }

  out.sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score
    return a.id - b.id
  })
  return out.slice(0, max)
}

/* ------------------------------------------------------------------ *
 * 详情页正文整理
 *   「升环」「升级强化」两段在原始描述里通常已经存在，详情页底部要单独
 *   展示，必须先从正文摘出来，否则同一段话会出现两次。
 * ------------------------------------------------------------------ */

// 正文中「升环」段落前的引导语。strict 用于非结尾位置，loose 用于结尾位置。
// 开头只吃掉空白，不吃标点——正文最后一句的句号要留下。
var LEAD_STRICT = /[\s\u00a0]*(?:升环施法效应|升环施法提升|升环施法|升环效应|升环|用更高环阶施法时|使用更高环阶法术位时|使用更高环阶时|使用[一二三四五六七八九\d]{1,2}环或更高(?:环阶)?法术位施展(?:该|此)法术时|使用更高(?:环阶)?法术位施展(?:该|此)法术时)[。：:，,]?[\s\u00a0]*$/
var LEAD_LOOSE = /[\s\u00a0]*(?:升环施法效应|升环施法提升|升环施法|升环效应|升环|更高环阶|更高法术位)[。：:，,]?[\s\u00a0]*$/

// 标点归一：分段符 / 逗号各自映射为正文里不会出现的字符
var PUNCT = {
  '。': '\u0001', '；': '\u0001', ';': '\u0001',
  '，': '\u0002', ',': '\u0002', '、': '\u0002'
}

/**
 * 整理描述文本。
 *
 * 原始 HTML 的换行是「源码折行」而不是分段，直接保留会把句子拦腰截断
 * （「创造 10 / 加仑干净的水」「Beckon / Air」）。所以逐个换行判断：
 *   - 前一句已经以句末标点收尾 → 是段落，保留换行
 *   - 否则 → 是折行，并回同一行；两侧有半角字符时补一个空格，
 *     避免「24小时」「阶HP」这种粘连
 * 同时清掉提取过程留下的多余空白，不改动任何字词。
 */
var SENTENCE_END = '。！？：!?:'

function tidyText(s) {
  var src = String(s === undefined || s === null ? '' : s).replace(/\r\n?/g, '\n')
  var out = ''

  for (var i = 0; i < src.length; i++) {
    var ch = src.charAt(i)
    if (ch !== '\n') {
      out += ch
      continue
    }

    // 换行前最后一个可见字符
    var prev = ''
    for (var j = out.length - 1; j >= 0; j--) {
      if (!/\s/.test(out.charAt(j))) { prev = out.charAt(j); break }
    }

    // 跳过换行之后的空白，拿到下一段的起始字符
    var k = i + 1
    while (k < src.length && /[\s\u00a0\u3000]/.test(src.charAt(k))) k++
    var next = src.charAt(k)

    out = out.replace(/[\s\u00a0\u3000]+$/, '')

    if (SENTENCE_END.indexOf(prev) > -1) {
      out += '\n'
    } else if (/[0-9A-Za-z]/.test(prev) || /[0-9A-Za-z]/.test(next)) {
      out += ' '
    }
    i = k - 1
  }

  return out
    .replace(/[ \t\u00a0\u3000]{2,}/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .replace(/ *\n */g, '\n')
    .trim()
}

/** 归一化文本，同时记录每个归一字符在原文中的下标 */
function normWithMap(s) {
  var str = ''
  var map = []
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i)
    if (/\s/.test(ch)) continue
    str += PUNCT[ch] || ch
    map.push(i)
  }
  return { str: str, map: map }
}

/**
 * 在正文里定位一段文字。
 * 字段提取时把换行压成了空格、把「。」换成了「；」，
 * 所以精确匹配失败后要再做一次「忽略空白 + 标点等价」的匹配。
 */
function locate(hay, needle) {
  if (!needle) return null
  var i = hay.indexOf(needle)
  if (i > -1) return { start: i, end: i + needle.length }

  var H = normWithMap(hay)
  var N = normWithMap(needle)
  if (!N.str) return null
  var j = H.str.indexOf(N.str)
  if (j < 0) return null
  return { start: H.map[j], end: H.map[j + N.str.length - 1] + 1 }
}

function isBlankTail(s) {
  return !s.replace(/[\s\u00a0。；;，,、.]+/g, '')
}

/**
 * 从描述中摘出「附在末尾的补充段落」（升环 / 升级强化）。
 * 只有在能确认位置时才摘，摘不到就把原文原样留着，底部也不再重复。
 * @returns {{desc:string, kept:string}}
 */
function detachTail(desc, text) {
  var src = String(desc || '')
  var raw = String(text || '').trim()
  // 没有补充段落时也要过一遍清洗，否则这类记录的描述会原样带出源码折行
  if (!raw) return { desc: tidyText(src), kept: '' }

  var out = src
  var kept = []

  function apply(seg) {
    var hit = locate(out, seg)
    if (!hit) {
      // 正文里没有这段，底部单独展示不会重复
      kept.push(seg)
      return
    }
    var head = out.slice(0, hit.start)
    var tail = out.slice(hit.end)

    if (isBlankTail(tail)) {
      // 结尾段：摘除，并顺手清掉前面孤零零的「升环施法。」引导语
      var h = head.replace(LEAD_LOOSE, '')
      // head 已以标点收尾时，不再保留 tail 里剩下的孤立标点
      out = h + (/[。；;，,、.][\s\u00a0]*$/.test(h) ? '' : tail)
      kept.push(seg)
    } else if (LEAD_STRICT.test(head)) {
      out = head.replace(LEAD_STRICT, '') + tail
      kept.push(seg)
    }
    // 中间位置且无引导语：保留在正文，底部不再重复
  }

  if (locate(out, raw)) {
    // 整段能连续定位就不拆，避免把原文的分句当成多段拼接
    apply(raw)
  } else {
    // 字段偶有多段以「；」拼接，去重后逐段处理
    var segs = raw.split(/[；;]/)
      .map(function (s) { return s.trim() })
      .filter(function (s) { return !!s })
    var uniq = []
    segs.forEach(function (s) { if (uniq.indexOf(s) < 0) uniq.push(s) })
    if (!uniq.length) uniq = [raw]
    uniq.forEach(apply)
  }

  return { desc: tidyText(out), kept: kept.join('；') }
}

/**
 * 组装详情页要展示的正文与底部补充条目。
 * @returns {{desc:string, foot:Array<{key:string,label:string,value:string}>}}
 */
function buildDetailText(desc, upcast, upgrade) {
  var a = detachTail(desc, upcast)
  var b = detachTail(a.desc, upgrade)

  var foot = []
  if (a.kept) foot.push({ key: 'upcast', label: '升环', value: a.kept })
  if (b.kept) {
    // 与升环段互相包含时只显示一次
    var dup = foot.some(function (f) {
      return f.value.indexOf(b.kept) > -1 || b.kept.indexOf(f.value) > -1
    })
    if (!dup) foot.push({ key: 'upgrade', label: '强化', value: b.kept })
  }

  return { desc: b.desc, foot: foot }
}

/**
 * 取详情。edition 省略时优先 2024，其次 2014。
 * 返回 record + 另一版快照 + 字段级差异。
 */
function getDetail(id, edition) {
  var doc = BY_ID[id]
  if (!doc) return null

  var target = edition === '2014' || edition === '2024' ? edition : null
  // DLC 法术只有一个 'base' 候选，忽略版本参数
  if (doc.source === 'dlc') target = 'base'
  else if (!target) target = doc.editionSet.indexOf('2024') > -1 ? '2024' : '2014'

  var cur = null
  var other = null
  doc.cands.forEach(function (c) {
    if (c.edition === target) cur = c
    else other = c
  })
  if (!cur) return null

  var groups = DETAIL_GROUPS.map(function (g) {
    var items = []
    g.fields.forEach(function (f) {
      var v = cur.rec[f]
      if (v === '' || v === undefined || v === null) return
      items.push({ field: f, label: FIELD_LABELS[f], value: v })
    })
    return { title: g.title, items: items }
  }).filter(function (g) { return g.items.length > 0 })

  var texts = buildDetailText(cur.rec.desc, cur.rec.upcast, cur.rec.upgrade)

  return {
    id: doc.id,
    key: doc.key,
    name: cur.rec.name,
    nameEn: doc.nameEn,
    edition: cur.edition,
    editions: doc.editionSet,
    source: doc.source || 'core',
    dlc: doc.dlc || '',
    dlcName: doc.dlcName || '',
    dlcSet: doc.dlcSet || [],
    levelLabel: levelLabel(cur.rec.levelNum),
    record: cur.rec,
    // 详情页展示用文本：desc 已摘除升环/强化段，foot 为底部补充条目
    text: texts,
    groups: groups,
    other: other ? { edition: other.edition, record: other.rec } : null,
    diffs: other ? diffRecords(cur.rec, other.rec) : []
  }
}

function normForCompare(v) {
  return lower(String(v === undefined || v === null ? '' : v))
    .replace(/[\s\u00a0]+/g, '')
    .replace(/[，。；：、！？（）“”‘’]/g, function (ch) {
      return { '，': ',', '。': '.', '；': ';', '：': ':', '、': ',', '！': '!', '？': '?', '（': '(', '）': ')', '“': '"', '”': '"', '‘': "'", '’': "'" }[ch]
    })
}

function diffRecords(a, b) {
  var out = []
  Object.keys(FIELD_LABELS).forEach(function (f) {
    if (f === 'name' || f === 'nameEn') return
    var va = a[f] === undefined ? '' : a[f]
    var vb = b[f] === undefined ? '' : b[f]
    if (normForCompare(va) !== normForCompare(vb)) {
      out.push({ field: f, label: FIELD_LABELS[f], a: va, b: vb })
    }
  })
  if (a.isRitual !== b.isRitual) {
    out.push({
      field: 'isRitual', label: '仪式',
      a: a.isRitual ? '是' : '否', b: b.isRitual ? '是' : '否'
    })
  }
  return out
}

/**
 * 两版对照，供「版本对比」使用。
 */
function compare(id) {
  var doc = BY_ID[id]
  if (!doc) return null
  var c14 = null
  var c24 = null
  doc.cands.forEach(function (c) {
    if (c.edition === '2014') c14 = c
    if (c.edition === '2024') c24 = c
  })
  if (!c14 || !c24) {
    return {
      id: doc.id, name: doc.name, nameEn: doc.nameEn,
      left: c14 ? { edition: '2014', record: c14.rec } : null,
      right: c24 ? { edition: '2024', record: c24.rec } : null,
      diffs: []
    }
  }
  return {
    id: doc.id,
    name: doc.name,
    nameEn: doc.nameEn,
    left: { edition: '2014', record: c14.rec },
    right: { edition: '2024', record: c24.rec },
    diffs: diffRecords(c14.rec, c24.rec)
  }
}

/**
 * 随机取一个法术，用于「随便看看」。
 */
function randomSpell(edition) {
  var pool = DOCS.filter(function (d) {
    return !edition || edition === 'all' || d.editionSet.indexOf(edition) > -1
  })
  if (!pool.length) return null
  var pick = pool[Math.floor(Math.random() * pool.length)]
  return toListItem(pick, pick.cands[0])
}

/**
 * 筛选项（来自构建产物，含计数）。
 */
function getMeta() {
  return META
}

function getFilterOptions() {
  return {
    levels: META.levels,
    schools: META.schools,
    classes: META.classes,
    damageTypes: META.damageTypes
  }
}

/** 可选类目列表 */
function getCategoryOptions() {
  return CATEGORIES.slice()
}

/** DLC 选项列表（代号 + 书名），用于「加入 DLC 法术」下拉菜单 */
function getDlcs() {
  return DLC_LIST.map(function (d) {
    var n = 0
    for (var i = 0; i < DLC_DOCS.length; i++) {
      if (DLC_DOCS[i].dlcSet.indexOf(d.code) > -1) n++
    }
    return { code: d.code, name: d.name, count: n }
  })
}

/**
 * 某个类目在指定版本下的可选值。
 * @returns {{labels: Array, values: Array}} 两个数组一一对应
 */
function getCategoryValues(categoryKey, edition) {
  var f = (META.facets && META.facets[edition]) || META

  if (categoryKey === 'level') {
    var lv = f.levels || []
    return {
      labels: lv.map(function (x) { return x.label }),
      values: lv.map(function (x) { return x.num })
    }
  }

  if (categoryKey === 'ritual') {
    return { labels: ['是', '否'], values: [true, false] }
  }

  var list
  if (categoryKey === 'school') list = f.schools
  else if (categoryKey === 'classes') list = f.classes
  else if (categoryKey === 'damageType') list = f.damageTypes
  list = list || []

  return {
    labels: list.map(function (x) { return x.name }),
    values: list.map(function (x) { return x.name })
  }
}

module.exports = {
  FIELD_LABELS: FIELD_LABELS,
  DETAIL_GROUPS: DETAIL_GROUPS,
  search: search,
  suggest: suggest,
  getDetail: getDetail,
  compare: compare,
  randomSpell: randomSpell,
  getMeta: getMeta,
  getFilterOptions: getFilterOptions,
  getCategoryOptions: getCategoryOptions,
  getCategoryValues: getCategoryValues,
  getDlcs: getDlcs,
  levelLabel: levelLabel,
  __docs: DOCS,
  __dlcDocs: DLC_DOCS
}
