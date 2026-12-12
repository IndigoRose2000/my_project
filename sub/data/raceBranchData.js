/**
 * 种族分支数据：把「所选分支」落到具体数值
 *
 * 种族数据里的 subraces 只写了分支名与通用描述（如「吐息与抗性均为火焰」），
 * 这里补上龙裔吐息的伤害类型 / 形状 / 豁免属性，供建卡页与人物详细展示。
 * 2014：形状与豁免由龙种决定（线状=敏捷豁免，锥状=体质豁免）；
 * 2024：统一敏捷豁免，形状每次喷吐时任选。
 */

var DRAGON = {
  '黑龙': { dmg: '强酸', shape2014: '30 尺长、5 尺宽的线状', save2014: '敏捷' },
  '蓝龙': { dmg: '闪电', shape2014: '30 尺长、5 尺宽的线状', save2014: '敏捷' },
  '黄铜龙': { dmg: '火焰', shape2014: '30 尺长、5 尺宽的线状', save2014: '敏捷' },
  '青铜龙': { dmg: '闪电', shape2014: '30 尺长、5 尺宽的线状', save2014: '敏捷' },
  '赤铜龙': { dmg: '强酸', shape2014: '30 尺长、5 尺宽的线状', save2014: '敏捷' },
  '金龙': { dmg: '火焰', shape2014: '15 尺锥状', save2014: '体质' },
  '绿龙': { dmg: '毒素', shape2014: '15 尺锥状', save2014: '体质' },
  '红龙': { dmg: '火焰', shape2014: '15 尺锥状', save2014: '体质' },
  '银龙': { dmg: '寒冷', shape2014: '15 尺锥状', save2014: '体质' },
  '白龙': { dmg: '寒冷', shape2014: '15 尺锥状', save2014: '体质' }
}

var SHAPE_2024 = '15 尺锥状或 30 尺长 5 尺宽的线状（每次喷吐任选）'

/** 该分支是否为已知龙种 */
function dragon(branch) {
  return DRAGON[branch] || null
}

/** 吐息武器的具体描述（伤害类型 · 形状 · 豁免） */
function breathText(branch, edition) {
  var d = dragon(branch)
  if (!d) return ''
  if (edition === '2024') return d.dmg + '伤害 · ' + SHAPE_2024 + ' · 敏捷豁免'
  return d.dmg + '伤害 · ' + d.shape2014 + ' · ' + d.save2014 + '豁免'
}

/** 伤害抗性（按龙种） */
function resistText(branch) {
  var d = dragon(branch)
  return d ? d.dmg + '抗性' : ''
}

/**
 * 某条种族特质在选定分支后要追加的说明。
 * 目前只有龙裔的吐息 / 抗性会随龙种改变；其余种族靠分支自身 lv1 文本说明。
 */
function traitNote(raceName, traitName, branch, edition) {
  if (!branch || raceName !== '龙裔') return ''
  if (traitName === '吐息武器') return breathText(branch, edition)
  if (traitName === '伤害抗性') return resistText(branch)
  return ''
}

module.exports = {
  DRAGON: DRAGON,
  dragon: dragon,
  breathText: breathText,
  resistText: resistText,
  traitNote: traitNote
}
