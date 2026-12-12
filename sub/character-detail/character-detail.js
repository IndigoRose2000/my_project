// 角色详细页：展示建卡所选角色的全部特性（含兼职：多职业/各职业等级/复合施法/兼职熟练项/特性冲突）
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var RB = require('../../data/raceBranchData')
var MC = require('../../services/multiclassService')
var SR = require('../../services/skillRulesService')
var SD = require('../../data/skillProfData')
var CF = require('../data/classFeatureData')
var FSD = require('../data/featureSpellData')
var RS = require('../data/featureScaleData')
var svc = require('../../services/spellService')
var FT = require('../../services/featureText')
var FP = require('../../services/featurePick')
var entry = require('../../services/entryGuard')
var app = getApp()

function charData(edition) {
  return edition === '2024' ? CHAR2024 : CHAR2014
}

function abilityModifier(v) {
  var m = Math.floor((v - 10) / 2)
  return m >= 0 ? '+' + m : '' + m
}

function skillName(key) {
  var s = SKF.skills.filter(function (x) { return x.key === key })[0]
  return s ? s.name : key
}

// 职业特性数据：兼容两版职业命名差异（2014 邪术师 / 魔契师（邪术师））
function featureKeyList(clsName) {
  if (clsName === '魔契师（邪术师）' || clsName === '魔契师') {
    return ['魔契师（邪术师）', '魔契师', '邪术师']
  }
  return [clsName]
}
function pickKey(obj, keys) {
  if (!obj) return null
  for (var i = 0; i < keys.length; i++) {
    if (obj[keys[i]]) return keys[i]
  }
  return null
}
function classFeatures(edition, clsName) {
  var group = CF.main[edition] || CF.main['2014']
  var k = pickKey(group, featureKeyList(clsName))
  return k ? group[k] : []
}
function subclassFeatures(edition, clsName, subName) {
  if (!subName) return []
  var group = CF.sub[edition] || CF.sub['2014']
  var k = pickKey(group, featureKeyList(clsName))
  if (!k) return []
  return group[k][subName] || []
}

// 主动 / 被动特性分类启发式：limit 含动作/反应，或 desc 中出现激活类动作描述 → 主动
function isActiveText(text, limit) {
  var lim = limit || ''
  var d = text || ''
  if (/动作|反应/.test(lim)) return true
  if (/(?:用|花费|消耗|作为|以)[^。；！？]{0,12}?(?:附赠动作|反应|动作)/.test(d)) return true
  if (/(?:激活|启动|发动)[^。；]{0,10}?(?:灵光|形态|能力|特性|光环)/.test(d)) return true
  if (/你可以使用(?:此|该|这一)特性/.test(d)) return true
  if (/(?:可以|能够)消耗[^。；]{0,10}?(?:法术位|次数|骰)/.test(d)) return true
  return false
}

Page({
  data: {
    theme: 'dark',
    statusStyle: '',
    headStyle: '',
    isLandscape: false,
    isWide: false,

    name: '',
    level: 1,
    edition: '2014',
    abilities: [],
    race: null,
    multiClasses: [],
    singleClass: null,
    background: null,
    feats: [],
    featCount: 0,
    featCapacity: 0,
    featFreeMode: false,
    featOver: false,
    spells: [],

    raceTraits: [],
    classIntro: '',
    backgroundSkills: [],
    skillRows: [],
    skillProfCount: 0,
    // 职业 / 子职携带的职业技能
    classSkillCards: [],
    skillDetail: null,
    introDetail: null,
    // 职业特性（按职业 + 子职，只列当前等级已获得）
    featureCards: [],
    // 特性视图：class = 按职业分组；type = 按主动 / 被动分组
    featureView: 'class',
    apGroups: [],

    // 兼职派生
    isMulticlass: false,
    mcGuide: '',
    mcCaster: null,
    mcSlotText: '',
    spellPrep: { total: 0, classes: [] },
    casterClassText: '',
    slotRows: [],
    pactRing: 0,
    mcProficiencies: [],
    mcConflicts: [],
    mcPrereqOk: true,
    mcPrereqIssues: [],
    proficiencyBonus: 2,
    // 法术详情弹窗
    spellDetail: null
  },

  onLoad: function () {
    // 入口兜底：非主页冷启动一律回主页
    if (entry.guardHome()) return
    this.computeLayout()
    this.applyTheme()
    this.buildDetail()
  },

  onShow: function () {
    this.applyTheme()
  },

  onResize: function () {
    this.computeLayout()
  },

  applyTheme: function () {
    this.setData({ theme: app.getTheme() })
  },

  computeLayout: function () {
    var info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    var menu = wx.getMenuButtonBoundingClientRect ? wx.getMenuButtonBoundingClientRect() : null
    var statusBar = info.statusBarHeight || 20
    var ww = info.windowWidth || 0
    var wh = info.windowHeight || 0
    // 顶部右侧留给小程序胶囊按钮
    var rightGap = menu && menu.left ? (ww - menu.left + 8) : 16
    this.setData({
      statusStyle: 'padding-top:' + statusBar + 'px;',
      headStyle: 'padding-left:24rpx; padding-right:' + rightGap + 'px;',
      isLandscape: ww > wh,
      isWide: ww >= 600,
      isNarrow: ww > 0 && ww < 360,
      windowWidth: ww,
      windowHeight: wh
    })
  },

  goBack: function () {
    wx.navigateBack()
  },

  // 从建卡页读取角色数据（通过 getCurrentPages 上一页实例）
  buildDetail: function () {
    var pages = getCurrentPages()
    var prev = pages.length > 1 ? pages[pages.length - 2] : null
    var prevData = prev && prev.data ? prev.data : {}

    var name = prevData.name || '未命名冒险者'
    var edition = prevData.edition || '2014'
    var CHAR = charData(edition)
    var abilities = (prevData.abilities || []).map(function (a) {
      return { key: a.key, label: a.label, short: a.short, value: a.value, mod: abilityModifier(a.value) }
    })
    var sel = prevData.selections || {}

    // 职业列表：优先 classes，回落单职业
    var classes = (prevData.classes || []).slice()
    if (!classes.length && sel.class) {
      classes = [{ name: sel.class, level: prevData.level || 1, subclass: sel.subclass || '' }]
    }
    var level = MC.totalLevel(classes) || (prevData.level || 1)

    // 各职业详情
    var multiClasses = classes.map(function (c, idx) {
      var info = CHAR.classes.filter(function (x) { return x.name === c.name })[0] || null
      var sub = null
      if (info && c.subclass) {
        sub = (info.subclasses || []).filter(function (s) { return s.name === c.subclass })[0] || null
      }
      var prof = MC.MULTICLASS_PROF[MC.normClass(c.name)] || '无'
      var intro = info ? (info.intro || '') : ''
      return {
        name: c.name,
        nameEn: info ? info.nameEn : '',
        level: Number(c.level) || 1,
        isMain: idx === 0,
        hitDie: info ? info.hitDie : '',
        primaryAttr: info ? info.primaryAttr : '',
        saveProf: info ? info.saveProf : '',
        spellType: info ? info.spellType : '',
        subclassName: sub ? sub.name : (c.subclass || ''),
        subclassDesc: sub ? (sub.desc || '') : '',
        intro: intro,
        introBrief: intro.length > 80 ? intro.slice(0, 80) + '…' : intro,
        mcProf: idx > 0 ? prof : ''
      }
    })

    // 种族（含所选亚种/纯血种：龙种 / 血系 / 遗赠 …）
    var raceName = sel.race
    var race = CHAR.races.filter(function (r) { return r.name === raceName })[0] || null
    var branchName = sel.raceOption || ''
    if (branchName === '默认（不启用该分支）') branchName = '纯血种'
    if (!branchName) branchName = '纯血种'
    var branch = null
    if (race && branchName && branchName !== '纯血种') {
      (race.subraces || []).forEach(function (b) { if (b.name === branchName) branch = b })
    }
    var branchDesc = ''
    if (branch) {
      branchDesc = (branch.lv1 && branch.lv1 !== '—') ? branch.lv1 : (branch.desc && branch.desc !== '—' ? branch.desc : '')
      if (raceName === '龙裔') {
        var breath = RB.breathText(branch.name, edition)
        if (breath) branchDesc = branchDesc ? branchDesc + ' · ' + breath : breath
      }
    } else if (branchName === '纯血种') {
      branchDesc = '仅保留种族基础特质，不启用亚种或变体加成'
    }
    var raceTraits = race ? race.traits.map(function (t) {
      var sp = FT.splitScaling(t.effect || '', FT.baseLevelOf(t.level))
      return {
        name: t.trait,
        category: t.category,
        effect: sp.desc,
        scale: sp.scale,
        note: RB.traitNote(raceName, t.trait, branch ? branch.name : '', edition)
      }
    }) : []
    // 抗性：龙裔按所选龙种落到具体伤害类型
    var resistText = race ? race.resist : ''
    if (raceName === '龙裔' && branch) {
      var rt = RB.resistText(branch.name)
      if (rt) resistText = rt
    }

    // 背景
    var backgroundName = sel.background
    var background = SKF.backgrounds.filter(function (b) { return b.name === backgroundName })[0] || null
    var backgroundSkills = background ? background.skills.map(skillName) : []

    // 专长
    var featNames = sel.feat || []
    var feats = featNames.map(function (n) {
      var f = SKF.featOf(n, edition)
      if (!f) return { name: n, desc: '' }
      var cat = f.cat && f.cat !== '通用' ? f.cat + ' · ' : ''
      return { name: f.name, desc: cat + f.desc, prereq: f.prereq, cat: f.cat || '' }
    })
    // 专长名额：职业等级 >= 属性提升等级即累计（与建卡页口径一致）
    var asiTable = SKF.asiLevels[edition] || SKF.asiLevels['2014']
    var boonLevel = (SKF.epicBoonLevel && SKF.epicBoonLevel[edition]) || 0
    var featCapacity = 0
    classes.forEach(function (c) {
      var ck = c.name === '魔契师' ? '魔契师（邪术师）' : c.name
      var lv = Number(c.level) || 1
      ;(asiTable[ck] || []).forEach(function (l) { if (lv >= l) featCapacity += 1 })
      if (boonLevel && lv >= boonLevel) featCapacity += 1
    })
    var featFreeMode = !!prevData.featFreeMode
    var featOver = featNames.length > featCapacity

    // 法术（按名称 → 补全 id / 环位 / 学派，供列表标注与查看详细）
    // 无详细资料的法术不给「查看详细」入口（详情页只有标题没有描述）
    var spellNames = sel.spell || []
    var spells = spellNames.map(function (n) {
      var res = svc.search({ keyword: n, edition: edition, page: 1, pageSize: 50 })
      var hit = res.items.filter(function (it) { return it.name === n })[0] || res.items[0]
      return {
        id: hit ? hit.id : '',
        name: n,
        ring: hit ? hit.levelLabel : '',
        ringNum: hit && hit.levelNum !== undefined ? hit.levelNum : 0,
        school: hit ? (hit.school || '') : '',
        isRitual: hit ? !!hit.isRitual : false,
        detailable: !!(hit && hit.id && svc.getDetail(hit.id, edition))
      }
    })

    // 职业特性 / 种族授予的「始终准备」法术（不占准备位）：合并进法术列表并标注来源。
    // mode=list（如 2014 魔契师宗主扩展法术）只是法表扩展，不算自动准备，不在此展示。
    var grantedBy = {}
    classes.forEach(function (c) {
      var lv = Number(c.level) || 1
      var keys = featureKeyList(c.name)
      ;(FSD[edition] || []).forEach(function (entry) {
        if ((entry.mode || 'always') !== 'always') return
        if (keys.indexOf(entry.cls) < 0) return
        if ((entry.featLv || 1) > lv) return
        if (entry.sub && entry.sub !== c.subclass) return
        var src = entry.sub ? (c.name + ' · ' + entry.sub) : (c.name + ' · ' + entry.feature)
        entry.spells.forEach(function (s) {
          if ((s.atLv || 1) <= lv && !grantedBy[s.name]) grantedBy[s.name] = src
        })
      })
    })
    var raceGrantedSrc = {}
    ;((FSD.race && FSD.race[edition]) || []).forEach(function (entry) {
      if (entry.race !== raceName) return
      if (entry.sub && entry.sub !== branchName) return
      entry.spells.forEach(function (s) {
        if ((s.atLv || 1) <= level && !raceGrantedSrc[s.name]) {
          raceGrantedSrc[s.name] = '种族 · ' + entry.race + (entry.sub ? ' · ' + entry.sub : '')
        }
      })
    })
    Object.keys(raceGrantedSrc).forEach(function (n) {
      if (!grantedBy[n]) grantedBy[n] = raceGrantedSrc[n]
    })
    var grantedSpellCount = 0
    Object.keys(grantedBy).forEach(function (n) {
      var already = spells.filter(function (s) { return s.name === n })[0]
      if (already) {
        // 已勾选的同名法术：仅标记授予来源，不重复展示
        already.granted = true
        already.source = grantedBy[n]
        grantedSpellCount += 1
        return
      }
      var res = svc.search({ keyword: n, edition: edition, page: 1, pageSize: 50 })
      var hit = res.items.filter(function (it) { return it.name === n })[0] || null
      spells.push({
        id: hit ? hit.id : '',
        name: n,
        ring: hit ? hit.levelLabel : '',
        ringNum: hit && hit.levelNum !== undefined ? hit.levelNum : 0,
        school: hit ? (hit.school || '') : '',
        isRitual: hit ? !!hit.isRitual : false,
        detailable: !!(hit && hit.id && svc.getDetail(hit.id, edition)),
        granted: true,
        source: grantedBy[n]
      })
      grantedSpellCount += 1
    })
    spells.sort(function (a, b) {
      if (a.granted !== b.granted) return a.granted ? 1 : -1
      return a.ringNum - b.ringNum
    })
    var selectedSpellCount = spells.length - grantedSpellCount

    // 技能：熟练来源（背景/种族自动 + 自选）+ 加值（属性调整值 + 熟练加值）
    var profPlan = SR.plan(classes, {
      edition: edition,
      background: backgroundName,
      race: raceName,
      feats: featNames
    })
    var profSource = {}
    profPlan.auto.forEach(function (k) { profSource[k] = profPlan.autoSources[k] })
    ;(sel.skill || []).forEach(function (n) {
      var k = SR.keyOf(n)
      if (!profSource[k]) profSource[k] = '自选熟练'
    })

    var attrModMap = {}
    abilities.forEach(function (a) { attrModMap[a.label] = Math.floor((a.value - 10) / 2) })
    var profBonus = MC.proficiencyBonus(classes)
    function signed(n) { return (n >= 0 ? '+' : '') + n }
    var skillRows = SKF.skills.map(function (s) {
      var base = attrModMap[s.attr] !== undefined ? attrModMap[s.attr] : 0
      var src = profSource[s.key] || ''
      var isProf = !!src
      return {
        name: s.name,
        nameEn: s.nameEn,
        attr: s.attr,
        attrMod: signed(base),
        bonus: signed(base + (isProf ? profBonus : 0)),
        proficient: isProf,
        source: src
      }
    })
    // 熟练技能排在前，其余保持原顺序
    skillRows.sort(function (a, b) { return (b.proficient ? 1 : 0) - (a.proficient ? 1 : 0) })

    // 兼职派生
    var caster = MC.calcSpellcasting(classes, edition)
    var spellPrep = MC.spellPreparation(classes, abilities, edition)
    var slotLv = ['1环', '2环', '3环', '4环', '5环', '6环', '7环', '8环', '9环']
    var slotText = caster.slots.map(function (n, i) { return n > 0 ? slotLv[i] + '×' + n : null })
      .filter(Boolean).join(' · ')

    // 各环位已勾选数量（复用法术列表已解析出的环位，避免重复查询；特性授予法术不占准备位，不计入）
    var spellCountByRing = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    spells.forEach(function (s) {
      if (s.granted) return
      if (s.ringNum >= 1 && s.ringNum <= 9) spellCountByRing[s.ringNum] += 1
    })
    var slotRows = caster.slots.map(function (n, i) {
      return { ring: slotLv[i], slots: n, spellCount: spellCountByRing[i + 1] }
    }).filter(function (r) { return r.slots > 0 || r.spellCount > 0 })
    var casterClassText = caster.detail || (caster.hasPact ? '魔契师（契约魔法）' : '无')
    var pactRing = caster.hasPact ? Math.min(5, Math.max(1, Math.ceil((caster.pactLevel || 1) / 2))) : 0
    var prereq = MC.checkPrerequisites(classes, abilities, edition)

    // 职业 / 子职携带的职业技能（本职池 + 子职授予 + 职业特性）
    var pickedKeySet = {}
    ;(sel.skill || []).forEach(function (n) { pickedKeySet[SR.keyOf(n)] = true })

    function skillItem(key) {
      var meta = SKF.skills.filter(function (x) { return x.key === key })[0]
      return {
        key: key,
        name: meta ? meta.name : key,
        nameEn: meta ? meta.nameEn : '',
        attr: meta ? meta.attr : '',
        desc: SD.descOf(key, edition) || ''
      }
    }

    var classSkillCards = classes.map(function (c) {
      var lv = Number(c.level) || 1
      var mainPool = SD.classPool(edition, c.name) || (SKF.classSkills[SR.skfClass(c.name)] || []).slice()
      var subGrant = c.subclass ? SD.subclassGrant(edition, c.subclass) : null
      var bonus = SD.classBonusGrant(edition, c.name, lv)
      function pick(list, exclude) {
        return list.filter(function (k) {
          return pickedKeySet[k] && (!exclude || exclude.indexOf(k) < 0)
        }).map(skillItem)
      }
      return {
        name: c.name,
        level: lv,
        subclassName: c.subclass || '',
        poolText: mainPool.map(skillName).join('、') || '—',
        picked: pick(mainPool),
        sub: subGrant ? {
          name: c.subclass,
          count: subGrant.count,
          note: subGrant.note || '',
          poolText: subGrant.pool ? subGrant.pool.map(skillName).join('、') : '任意技能',
          picked: pick(subGrant.pool || SD.SKILL_ORDER, mainPool)
        } : null,
        bonus: bonus ? {
          feature: bonus.feature,
          count: bonus.count,
          note: bonus.note || '',
          poolText: bonus.pool ? bonus.pool.map(skillName).join('、') : '任意技能',
          picked: pick(bonus.pool || SD.SKILL_ORDER, mainPool)
        } : null
      }
    })

    // 职业特性：只列当前职业等级已获得的特性（本职 + 子职），按等级排序
    // 同名特性随等级重复的条目合并为一条，级值拆到 ★ 行
    // 属性调整值映射（供「次数＝属性调整值」类资源计算）
    var modMap = {}
    abilities.forEach(function (a) {
      if (a.short && a.mod !== undefined) modMap[String(a.short).toLowerCase()] = Number(a.mod)
      else if (a.key) modMap[String(a.key).toLowerCase()] = a.mod !== undefined ? Number(a.mod) : Math.floor((Number(a.value) - 10) / 2)
    })
    function tierText(entry, lv) {
      var cur = null, next = null
      entry.tier.forEach(function (t) {
        if (lv >= t[0]) cur = t[1]
        else if (!next) next = t
      })
      if (!cur) cur = entry.tier[0][1]
      return cur + (next ? '（' + next[0] + '级起 ' + next[1] + '）' : '')
    }
    function calcResources(clsName, clsSub, lv) {
      var list = RS[edition] && RS[edition][clsName] ? RS[edition][clsName] : []
      return list.filter(function (entry) {
        if (entry.sub && entry.sub !== clsSub) return false
        return true
      }).map(function (entry) {
        var value
        if (entry.tier) value = tierText(entry, lv)
        else if (entry.modKey) value = Math.max(modMap[entry.modKey] || 0, entry.min || 1) + ' 次'
        else value = entry.fn ? String(entry.fn(lv, modMap)) : ''
        return { name: entry.name, value: value, note: entry.note || '' }
      })
    }
    var rawFeat = {}
    var featureCards = classes.map(function (c, idx) {
      var lv = Number(c.level) || 1
      function pack(list, kind, sourceName) {
        return list.filter(function (f) { return (Number(f.lv) || 0) <= lv })
          .map(function (f) {
            var choiceKey = c.name + '|' + f.name
            var rawKey = idx + '|' + kind + '|' + f.lv + '|' + f.name
            // 原文留在页面实例上，供 ⓘ 展开时按需生成结构化详细（不进 setData）
            rawFeat[rawKey] = {
              edition: edition, cls: c.name, sub: kind === '子职' ? (c.subclass || '') : '',
              name: f.name, desc: f.desc || ''
            }
            // 分支选项只用来描述「已选了几项」，详情页不提供改选
            var picked = FP.pickedOf((sel.featureChoice || {})[choiceKey])
            var pickText = ''
            if (picked.length) {
              var pick = FP.parsePick({
                edition: edition, cls: c.name, sub: kind === '子职' ? (c.subclass || '') : '',
                name: f.name, desc: f.desc || '', allDesc: f.descAll || f.desc,
                lv: Number(f.lv) || 0, lvs: f.lvs, level: lv, subclasses: []
              })
              pickText = pick ? FP.textOf(pick, picked) : '已选：' + picked.join('、')
            }
            return {
              fid: rawKey,
              rawKey: rawKey,
              lv: Number(f.lv) || 0,
              name: f.name,
              nameEn: f.en || '',
              cat: f.cat || '',
              limit: f.limit || '',
              brief: FT.briefOf(edition, c.name, kind === '子职' ? (c.subclass || '') : '', f.name, f.desc) ||
                FT.formatDescLines(f.desc) || '',
              desc: FT.formatDescLines(f.desc) || '',
              scale: f.scale || '',
              kind: kind,
              sourceName: sourceName,
              pickText: pickText
            }
          })
      }
      var items = pack(FT.mergeFeatureList(classFeatures(edition, c.name)), '本职', c.name)
        .concat(pack(FT.mergeFeatureList(subclassFeatures(edition, c.name, c.subclass)), '子职', c.subclass || ''))
      items.sort(function (a, b) {
        if (a.lv !== b.lv) return a.lv - b.lv
        return a.kind === b.kind ? 0 : (a.kind === '本职' ? -1 : 1)
      })
      return {
        idx: idx,
        name: c.name,
        level: lv,
        subclass: c.subclass || '',
        isMain: idx === 0,
        items: items,
        count: items.length,
        resources: calcResources(c.name, c.subclass || '', lv)
      }
    })

    // 主动 / 被动视图：种族特质 + 全部职业特性，按启发式分类
    var apItems = []
    raceTraits.forEach(function (t) {
      apItems.push({
        fid: 'race|' + t.name,
        name: t.name,
        lv: null,
        kind: '种族',
        sourceName: race ? race.name : '',
        desc: t.effect,
        scale: t.scale,
        active: isActiveText(t.effect, '')
      })
    })
    featureCards.forEach(function (card) {
      card.items.forEach(function (ft) {
        apItems.push({
          fid: card.idx + '|' + ft.fid,
          rawKey: ft.rawKey,
          name: ft.name,
          lv: ft.lv,
          kind: ft.kind,
          sourceName: card.name + (card.subclass ? ' · ' + card.subclass : ''),
          desc: ft.brief || ft.desc,
          scale: ft.scale,
          active: isActiveText(ft.desc, ft.limit)
        })
      })
    })
    var apGroups = [
      { key: 'active', title: '主动特性', items: apItems.filter(function (x) { return x.active }) },
      { key: 'passive', title: '被动特性', items: apItems.filter(function (x) { return !x.active }) }
    ]

    this._rawFeat = rawFeat
    this.setData({
      name: name,
      level: level,
      edition: edition,
      abilities: abilities,
      race: race ? {
        name: race.name,
        nameEn: race.nameEn,
        size: race.size,
        speed: race.speed,
        asi: race.asi,
        resist: resistText,
        darkvision: race.darkvision,
        role: race.role,
        branchLabel: '亚种',
        branch: branchName,
        branchTag: branch ? (branch.category || '') : '',
        branchDesc: branchDesc
      } : null,
      raceTraits: raceTraits,
      multiClasses: multiClasses,
      singleClass: multiClasses.length === 1 ? multiClasses[0] : null,
      background: background ? { name: background.name, desc: background.desc } : null,
      backgroundSkills: backgroundSkills,
      feats: feats,
      featCount: featNames.length,
      featCapacity: featCapacity,
      featFreeMode: featFreeMode,
      featOver: featOver,
      spells: spells,
      selectedSpellCount: selectedSpellCount,
      grantedSpellCount: grantedSpellCount,
      skillRows: skillRows,
      skillProfCount: skillRows.filter(function (r) { return r.proficient }).length,
      classSkillCards: classSkillCards,
      featureCards: featureCards,
      featureView: 'class',
      apGroups: apGroups,
      isMulticlass: classes.length > 1,
      mcGuide: MC.guideText(edition),
      mcCaster: caster,
      mcSlotText: slotText,
      spellPrep: spellPrep,
      casterClassText: casterClassText,
      slotRows: slotRows,
      pactRing: pactRing,
      mcProficiencies: MC.multiclassProficiencies(classes),
      mcConflicts: MC.featureConflicts(classes, edition),
      mcPrereqOk: prereq.ok,
      mcPrereqIssues: prereq.issues,
      proficiencyBonus: MC.proficiencyBonus(classes)
    })
  },

  /* ---------------- 法术详情弹窗 ---------------- */

  showSpellDetail: function (e) {
    var ds = e.currentTarget.dataset || {}
    var name = ds.name
    var id = ds.id
    var edition = this.data.edition
    var item = (this.data.spells || []).filter(function (s) { return s.name === name })[0] || null
    if (!id && item) id = item.id
    var detail = id ? svc.getDetail(id, edition) : null
    var sections = []
    if (detail) {
      // 「描述 / 升环」改用下方已剥离升环段的清洁文本，避免同一段内容重复出现
      detail.groups.filter(function (g) {
        return g.title !== '描述' && g.title !== '升环'
      }).forEach(function (g) {
        sections.push({
          label: g.title,
          text: g.items.map(function (it) { return it.label + '：' + it.value }).join('\n')
        })
      })
      if (detail.text && detail.text.desc) sections.push({ label: '描述', text: detail.text.desc })
      ;(detail.text && detail.text.foot ? detail.text.foot : []).forEach(function (f) {
        sections.push({ label: f.label, text: f.value })
      })
    }
    if (!sections.length) sections.push({ label: '说明', text: '未找到该法术的详细资料。' })
    this.setData({
      spellDetail: {
        title: name || '法术',
        subtitle: (detail && detail.nameEn) || '',
        badge: item ? (item.ring + (item.school ? ' · ' + item.school : '')) : '',
        sections: sections
      }
    })
  },

  closeSpellDetail: function () {
    this.setData({ spellDetail: null })
  },

  /* ---------------- 特性详细弹窗（ⓘ） ---------------- */

  showFeatureDetail: function (e) {
    var key = (e.currentTarget.dataset || {}).key
    var raw = this._rawFeat && this._rawFeat[key]
    if (!raw) return
    var item = null
    ;(this.data.featureCards || []).forEach(function (card) {
      card.items.forEach(function (ft) { if (ft.rawKey === key) item = ft })
    })
    var blocks = FT.detailOf(raw.edition, raw.cls, raw.sub, raw.name, raw.desc)
    if (!blocks.length) blocks = [{ t: 'p', x: '暂无详细文本。' }]
    var meta = []
    if (item) {
      if (item.lv) meta.push('第 ' + item.lv + ' 级')
      if (item.kind) meta.push(item.kind)
      if (item.cat) meta.push(item.cat)
      if (item.limit) meta.push(item.limit)
    }
    this.setData({
      featureDetail: {
        title: raw.name,
        subtitle: item ? (item.nameEn || '') : '',
        meta: meta.join(' · '),
        blocks: blocks
      }
    })
  },

  closeFeatureDetail: function () {
    this.setData({ featureDetail: null })
  },

  /* ---------------- 特性视图切换（按职业 / 按主动被动） ---------------- */

  switchFeatureView: function (e) {
    var v = (e.currentTarget.dataset || {}).view
    this.setData({ featureView: v === 'type' ? 'type' : 'class' })
  },

  /* ---------------- 技能详情弹窗 ---------------- */

  showSkillDetail: function (e) {
    var ds = e.currentTarget.dataset || {}
    var key = ds.key
    if (!key) return
    var meta = SKF.skills.filter(function (x) { return x.key === key })[0]
    if (!meta) return
    var edition = this.data.edition
    var desc = SD.descOf(key, edition)
    var sections = [
      { label: '关联属性', text: meta.attr + '（' + meta.nameEn + '）' }
    ]
    if (desc) {
      sections.push({
        label: edition === '2024' ? '2024 规则描述' : '2014 规则描述',
        text: desc.replace(/\n?\s*l\s+/g, '\n· ')
      })
    }
    // 该技能可从哪些职业 / 子职获得，以及当前角色是否熟练
    var sources = []
    Object.keys(SKF.classSkills).forEach(function (cls) {
      var pool = SD.classPool(edition, cls) || SKF.classSkills[cls] || []
      if (pool.indexOf(key) > -1) sources.push(cls + ' 本职技能表')
    })
    ;(SD.SUBCLASS_SKILLS[edition] || []).forEach(function (g) {
      if (!g.pool || g.pool.indexOf(key) > -1) sources.push(g.className + '·' + g.subclass)
    })
    ;(SD.CLASS_BONUS_SKILLS[edition] || []).forEach(function (g) {
      if (!g.pool || g.pool.indexOf(key) > -1) sources.push(g.className + '·' + g.feature)
    })
    if (sources.length) {
      var uniq = []
      sources.forEach(function (s) { if (uniq.indexOf(s) < 0) uniq.push(s) })
      sections.push({ label: '可获得途径', text: uniq.join('\n') })
    }
    var row = (this.data.skillRows || []).filter(function (r) { return r.name === meta.name })[0]
    if (row) {
      sections.push({
        label: '当前角色',
        text: (row.proficient ? '已熟练（' + (row.source || '自选熟练') + '）' : '未熟练') +
          '　属性调整值 ' + row.attrMod + '　检定加值 ' + row.bonus
      })
    }
    this.setData({
      skillDetail: { title: meta.name, subtitle: meta.nameEn, badge: '属性 · ' + meta.attr, sections: sections }
    })
  },

  closeSkillDetail: function () {
    this.setData({ skillDetail: null })
  },

  /* ---------------- 职业简介弹窗 ---------------- */

  showIntroDetail: function (e) {
    var name = (e.currentTarget.dataset || {}).name
    if (!name) return
    var src = null
    if (this.data.singleClass && this.data.singleClass.name === name) src = this.data.singleClass
    else src = (this.data.multiClasses || []).filter(function (x) { return x.name === name })[0]
    if (!src || !src.intro) return
    this.setData({
      introDetail: {
        title: src.name + ' · 职业简介',
        subtitle: src.nameEn || '',
        badge: '',
        sections: [{ label: '职业介绍', text: src.intro }]
      }
    })
  },

  closeIntroDetail: function () {
    this.setData({ introDetail: null })
  },

  stopProp: function () {}
})
