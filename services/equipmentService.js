/**
 * 装备道具查询服务（纯逻辑，不依赖页面 / UI）
 *
 * 数据：data/equipment.js（由 5e CHM 解析文档生成）
 *  - weapons 武器：39 条，含 2014/2024 两版
 *  - armors  护甲：13 条，含两版
 *  - gear    道具：131 条，含两版
 *
 * 检索语义与 spellService 一致：空格分词的 AND，多词命中加权排序。
 * 武器筛选类目（最多 3 个、不可重复）：
 *   category 类别 / range 远近 / damageType 伤害类型 / reach 触及 / twoHanded 双手
 */

var DATA = require('../data/equipment.js')

var TYPES = {
  weapon: { key: 'weapon', label: '武器', list: 'weapons' },
  armor: { key: 'armor', label: '护甲', list: 'armors' },
  gear: { key: 'gear', label: '道具', list: 'gear' }
}

/** 武器可筛选类目 */
var WEAPON_CATEGORIES = [
  { key: 'category', label: '类别' },
  { key: 'range', label: '远近' },
  { key: 'damageType', label: '伤害类型' },
  { key: 'reach', label: '触及' },
  { key: 'twoHanded', label: '双手' }
]

/** 每类目的取值（label/value），随版本略有差异 */
var WEAPON_VALUES = {
  category: ['简易', '军用'],
  range: ['近战', '远程'],
  damageType: ['钝击', '穿刺', '挥砍'],
  reach: ['有', '无'],
  twoHanded: ['是', '否']
}

function lower(s) {
  return (s || '').toLowerCase()
}

function tokenize(kw) {
  return lower(kw).split(/\s+/).filter(function (t) { return !!t })
}

function dash(s) {
  var v = String(s == null ? '' : s).trim()
  return (v === '－' || v === '-' || v === '—' || v === '--') ? '' : v
}

/* ---------------- 索引 ---------------- */

var INDEX = {}

function buildIndex(type) {
  var list = DATA[TYPES[type].list] || []
  var docs = list.map(function (it) {
    var eds = {}
    Object.keys(it.editions).forEach(function (ed) {
      var r = it.editions[ed]
      eds[ed] = {
        rec: r,
        text: lower([
          it.name, it.nameEn,
          r.category, r.range, r.damage, r.damageType, r.price, r.weight,
          (r.properties || []).join(' '), r.propertyText, r.mastery,
          r.ac, r.strength, r.stealth, r.desc
        ].filter(function (x) { return !!x }).join(' ')),
        damageType: r.damageType || '',
        category: r.category || '',
        range: r.range || ''
      }
    })
    return {
      id: it.id, name: it.name, nameEn: it.nameEn,
      nameLower: lower(it.name), nameEnLower: lower(it.nameEn),
      eds: eds
    }
  })
  INDEX[type] = docs
  return docs
}

;['weapon', 'armor', 'gear'].forEach(buildIndex)

function docsOf(type) {
  return INDEX[type] || []
}

/* ---------------- 查询 ---------------- */

/**
 * 检索列表行。
 * q: { type, edition, keyword, filters:[{category,value}], sort, desc }
 * filters 仅对武器生效（其余类型忽略）。
 */
function search(q) {
  q = q || {}
  var type = TYPES[q.type] ? q.type : 'weapon'
  var ed = q.edition === '2024' ? '2024' : '2014'
  var tokens = tokenize(q.keyword)
  var filters = (q.filters || []).filter(function (f) {
    return f && f.category && f.value !== '' && f.value != null
  })

  var rows = []
  docsOf(type).forEach(function (doc) {
    var e = doc.eds[ed] || doc.eds['2014'] || doc.eds['2024']
    if (!e) return

    // 筛选（AND）
    for (var i = 0; i < filters.length; i++) {
      var f = filters[i]
      if (!matchFilter(e, f)) return
    }

    var score = 0
    if (tokens.length) {
      for (var t = 0; t < tokens.length; t++) {
        var tk = tokens[t]
        var at = -1
        if (doc.nameLower.indexOf(tk) > -1) at = doc.nameLower.indexOf(tk)
        else if (doc.nameEnLower.indexOf(tk) > -1) at = doc.nameEnLower.indexOf(tk) + 40
        else if (e.text.indexOf(tk) > -1) at = e.text.indexOf(tk) + 80
        if (at < 0) return
        score += (at === 0 ? 100 : (at < 40 ? 60 : (at < 80 ? 30 : 10)))
      }
    }
    rows.push({ doc: doc, rec: e.rec, score: score })
  })

  // 排序
  var sort = q.sort || 'name'
  var desc = !!q.desc
  rows.sort(function (a, b) {
    var r = 0
    if (sort === 'relevance' && tokens.length) {
      r = b.score - a.score
    } else if (sort === 'weight') {
      r = weightNum(a.rec.weight) - weightNum(b.rec.weight)
    } else if (sort === 'price') {
      r = priceNum(a.rec.price) - priceNum(b.rec.price)
    } else {
      r = a.doc.name.localeCompare(b.doc.name, 'zh-Hans-CN')
    }
    if (!r) r = a.doc.id - b.doc.id
    return desc ? -r : r
  })

  return {
    total: rows.length,
    items: rows.map(function (row) { return listView(type, row.doc, row.rec, ed) })
  }
}

function matchFilter(e, f) {
  var cat = f.category
  var v = f.value
  if (cat === 'category') return e.category === v
  if (cat === 'range') return e.range === v
  if (cat === 'damageType') return e.damageType === v
  if (cat === 'reach') return (!!e.rec.reach) === (v === '有' || v === true)
  if (cat === 'twoHanded') return (!!e.rec.twoHanded) === (v === '是' || v === true)
  return true
}

function priceNum(s) {
  var m = String(s || '').match(/([\d,]+(?:\.\d+)?)/)
  return m ? parseFloat(m[1].replace(/,/g, '')) : 0
}

function weightNum(s) {
  var str = String(s || '')
  var m = str.match(/([\d.]+)\s*\/\s*(\d+)/)
  if (m) return parseFloat(m[1]) / parseFloat(m[2])
  m = str.match(/([\d,]+(?:\.\d+)?)/)
  return m ? parseFloat(m[1].replace(/,/g, '')) : 0
}

function listView(type, doc, rec, ed) {
  var base = { id: doc.id, name: doc.name, nameEn: doc.nameEn }
  if (type === 'weapon') {
    base.category = rec.category
    base.range = rec.range
    base.damage = [rec.damage, rec.damageType].filter(Boolean).join(' ')
    base.price = rec.price
    base.weight = rec.weight
    base.mastery = rec.mastery || ''
    base.tags = []
    if (rec.reach) base.tags.push('触及')
    if (rec.twoHanded) base.tags.push('双手')
    if (rec.finesse) base.tags.push('灵巧')
    if (rec.light) base.tags.push('轻型')
    if (rec.heavy) base.tags.push('重型')
  } else if (type === 'armor') {
    base.category = rec.category
    base.ac = rec.ac
    base.weight = rec.weight
    base.price = rec.price
    base.stealth = rec.stealth
  } else {
    base.price = rec.price
    base.weight = rec.weight
    base.desc = rec.desc || ''
  }
  return base
}

/** 详情页数据 */
function getDetail(type, id, edition) {
  var ed = edition === '2024' ? '2024' : '2014'
  var item = (DATA[TYPES[type] ? TYPES[type].list : 'weapons'] || []).filter(function (x) {
    return x.id === Number(id)
  })[0]
  if (!item) return null
  var rec = item.editions[ed] || item.editions['2014'] || item.editions['2024']
  if (!rec) return null

  var detail = {
    id: item.id, type: type, name: item.name, nameEn: item.nameEn,
    edition: item.editions[ed] ? ed : (item.editions['2014'] ? '2014' : '2024'),
    rec: rec, stats: [], sections: []
  }

  if (type === 'weapon') {
    detail.stats = [
      { k: '伤害', v: [rec.damage, rec.damageType].filter(Boolean).join(' ') },
      { k: '类别', v: rec.category },
      { k: '远近', v: rec.range },
      { k: '价格', v: rec.price },
      { k: '重量', v: dash(rec.weight) },
      { k: '精通', v: dash(rec.mastery) }
    ].filter(function (x) { return !!x.v })
    detail.sections = [
      { title: '武器词条', items: detailProps(rec, DATA.weaponProps) },
      { title: '精通词条', items: masteryDetail(rec, DATA.mastery) },
      { title: '特殊说明', items: specialNotes(rec) }
    ].filter(function (s) { return s.items.length })
  } else if (type === 'armor') {
    detail.stats = [
      { k: '护甲等级', v: rec.ac },
      { k: '类别', v: rec.category },
      { k: '力量要求', v: dash(rec.strength) },
      { k: '隐匿', v: dash(rec.stealth) },
      { k: '价格', v: rec.price },
      { k: '重量', v: dash(rec.weight) }
    ].filter(function (x) { return !!x.v })
    detail.sections = [{ title: '规则说明', items: DATA.armorNotes || [] }]
  } else {
    detail.stats = [
      { k: '价格', v: rec.price },
      { k: '重量', v: dash(rec.weight) }
    ].filter(function (x) { return !!x.v })
    if (rec.desc) {
      detail.sections = [{ title: '物品说明', text: rec.desc }]
    }
  }
  return detail
}

function detailProps(rec, all) {
  var props = rec.properties || []
  if (!props.length) return []
  return (all || []).filter(function (p) {
    var cn = p.name.split(' ')[0]
    return props.some(function (x) { return x.indexOf(cn) === 0 })
  })
}

function masteryDetail(rec, all) {
  if (!rec.mastery) return []
  var name = String(rec.mastery).replace(/[（(].*$/, '')
  return (all || []).filter(function (m) {
    return m.name.indexOf(name) === 0
  })
}

function specialNotes(rec) {
  var notes = []
  if (rec.reach) notes.push({ name: '触及', desc: '用该武器攻击时触及范围增加 5 尺，也会影响借机攻击。' })
  if (rec.twoHanded) notes.push({ name: '双手', desc: '用该武器攻击时需双手并用。' })
  if (rec.mastery) notes.push({ name: '精通解锁', desc: '须拥有武器精通特性（如战士的武器精通）才能使用该精通词条。' })
  return notes
}

/** 武器筛选类目选项（供 UI picker） */
function getWeaponCategories() {
  return WEAPON_CATEGORIES
}

function getWeaponValues(cat) {
  return WEAPON_VALUES[cat] || []
}

/** 版本可用性：某条目在哪些版本存在 */
function editionsOf(type, id) {
  var item = (DATA[TYPES[type] ? TYPES[type].list : 'weapons'] || []).filter(function (x) {
    return x.id === Number(id)
  })[0]
  return item ? Object.keys(item.editions) : []
}

module.exports = {
  DATA: DATA,
  TYPES: TYPES,
  search: search,
  getDetail: getDetail,
  getWeaponCategories: getWeaponCategories,
  getWeaponValues: getWeaponValues,
  editionsOf: editionsOf,
  priceNum: priceNum,
  weightNum: weightNum
}
