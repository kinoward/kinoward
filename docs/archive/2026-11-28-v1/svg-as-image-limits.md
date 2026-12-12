# 第一版 SVG 图片模式实测

> 2026-11-28 的 Chrome 测试。旧版动画已归档，以下行为仅供回溯。

主页把 SVG 放在 `img` 中，内容依赖内嵌资源。当时可以显示内嵌字体、PNG、GIF、`foreignObject`，并播放 CSS、SMIL 和基于 `steps()` 的精灵图动画。外部字体与外部图片不会载入。当时没有单独验证脚本交互。

当时的原始文件响应包含 `cache-control: max-age=300`。缓存尚未失效时可能看到旧图。SVG 作为图片仍能正常渲染。

- 使用 HarfBuzz 裁剪字体后，单个拉丁字重约 8.5 KB，含 39 个汉字的子集约 10.7 KB。数据仅适用于旧字形集合和旧裁剪参数。
- 八帧、单帧宽 880 像素的 PNG8 精灵图约 194 KB。同一批图用 WebP 编码更大。
- 联系区通过 `defs` 和 `use` 重用图形，SVG 从 190 KB 降至 115 KB。
- 动画排障见[视口外截图](offscreen-svg-not-animating.md)、[变换覆盖](css-transform-overrides-svg-transform.md)和[重绘成本](animated-calendar-repaint.md)。
