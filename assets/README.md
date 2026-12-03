# assets —— 详情页视觉素材

放素材之前不需要改任何模板，配好图后在
`pages/index/index.js` 顶部的 `LEVEL_ICON` / `SPELL_ART` 映射表里登记路径即可。

## level/ —— 环位图标

替换懒位槽里的「三环 / 戏法」文字。

- 命名：`level/0.png`（戏法）、`level/1.png` … `level/9.png`
- 建议尺寸：108 × 108 px（54pt @2x），透明底 PNG
- 最高不超过 600 × 600 px；单张压到 20 KB 以内
- 显示区域 58rpx 见方，按 `aspectFit` 居中，竖版图形也能放

登记方式：

```js
var LEVEL_ICON = {
  0: '/assets/level/0.png',
  1: '/assets/level/1.png'
  // …
}
```

未登记的环位自动回退成「N环 / 戏法」文字，不会留空。

## art/ —— 详情页背景插图

铺在描述区整块圆角大框的底下，上面叠了一层浅色遮罩保证正文可读。

- 命名：`art/<法术key>.jpg`，key 取 `data/spells.js` 里每个法术的 `key`
  例如 `fireball`、`shield`、`magicmissile`
- 建议尺寸：宽 750 px、高 1200 px 左右，`aspectFill` 铺满，允许裁切
- 单张压到 100 KB 以内，首屏点开才加载，不要一次塞太多
- 图越暗、细节越碎，遮罩下越干净；高亮大色块会透过遮罩影响阅读

登记方式：

```js
var SPELL_ART = {
  fireball: '/assets/art/fireball.jpg',
  shield: '/assets/art/shield.jpg'
}
```

未登记的插图不渲染图层，大框保持浅色底。

## 想调整的地方

- 遮罩深浅：`pages/index/index.wxss` 里 `.art-veil` 的 `rgba(..., 0.6)`
- 图标显示尺寸：`.lv-img` 的 `width` / `height`
- 插图改到侧边而不是铺满：把 `.art` 的 `width` 改成定宽并 `right` 对齐
