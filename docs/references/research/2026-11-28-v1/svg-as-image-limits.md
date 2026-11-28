# SVG 作为图片显示时的能力边界

## 背景

主页的 SVG 通过 `<img>` 显示，处在浏览器的"图片模式"：页面不能和图片交互，图片也不能加载外部资源。下面这些边界决定了生成器为什么要把字体和位图都嵌进 SVG。

## 结论

在 Chrome 中通过 DevTools 协议实测。

**能用：**
- CSS `@keyframes`、SMIL 动画。
- base64 嵌入的 `@font-face`。
- data URI 嵌入的 PNG 和动图 GIF。
- 雪碧图配合 `steps()` 做逐帧动画（主角骑行就是这样做的）。
- `foreignObject` 在本次 Chrome 图片模式测试中可以渲染。

**不能用：**
- 外部字体和外部图片，图片模式下不会加载。
- 脚本和交互（hover、点击）也不可用。这是图片模式的通用限制，没有单独测试。

**其他行为：**
- `raw.githubusercontent.com` 的 CSP（`default-src 'none'`）不影响 SVG 作为图片渲染。
- raw 文件带 `cache-control: max-age=300`，改动大约 5 分钟后才会看到。
- 视口外的图片要等可见后才开始动画（见 [排障条目](../../../troubleshooting/svg-rendering/offscreen-svg-not-animating.md)）。
- CSS 动画的 `transform` 会覆盖 SVG 的 `transform` 属性（见 [排障条目](../../../troubleshooting/svg-rendering/css-transform-overrides-svg-transform.md)）。

**体积参考：**
- 字体子集（`subset-font`，基于 harfbuzz）：每个拉丁字重约 8.5 KB，39 个汉字约 10.7 KB。
- 首屏雪碧图 8 帧 × 880 px，存成 PNG8（Pillow FASTOCTREE 量化）约 194 KB。WebP 反而更大。
- 重复的图形用 `<defs>` + `<use>` 复用：联系区 SVG 从 190 KB 降到 115 KB。

## 适用条件

只验证过 Chrome，Safari 和 Firefox 的表现没有验证。

## 验证方式

`GITHUB_TOKEN=$(gh auth token) npm run preview && npm run shots`，按不同延迟截图，检查动画进度。

## 失效条件

浏览器调整图片模式策略，或 GitHub 改变 SVG 的代理和渲染方式时失效。
