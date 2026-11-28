# ADR-0001：用 `<picture>` 加自包含动画 SVG 渲染主页

## 状态

已接受（2026-11-28）

## 背景

GitHub 只把 `kinoward/kinoward` 仓库的 `README.md` 显示在个人主页上，而且会过滤 README 里的 HTML：`style`、`class`、内联 `<svg>`、图片热区和视频自动播放都会被去掉（见 [README 过滤规则](../references/research/2026-11-28-v1/github-readme-sanitizer.md)）。

设计要求是：动画多、活泼，深色版 SpaceX 风、浅色版 Tesla 风，并跟随访客的 GitHub 主题切换（见 [设计方向](../product-specs/design-direction.md)）。

## 决策

- 每个区块生成一张独立 SVG，深浅各一版，写到 `assets/profile/{name}-{dark|light}.svg`。
- `README.md` 用 `<picture>` + `<source media="(prefers-color-scheme: dark)">` 切换深浅版本；需要跳转的图片外面包 `<a>`。
- 动画全部写在 SVG 内部的 CSS 里（`@keyframes`）。基础样式写最终状态，`@media (prefers-reduced-motion: reduce)` 关闭全部动画。
- 字体只把用到的字形子集化后以 base64 `@font-face` 嵌入，位图以 data URI 嵌入。SVG 当图片显示时不能加载任何外部资源。
- 以上全部由 `src/build.ts` 生成，`README.md` 和 `assets/profile/` 不手改。

## 影响

- 正面：风格和动画完全可控，不依赖第三方统计服务；深浅两版随主题切换。
- 负面：
  - 图片内部无法点击，也不能读取当前时间（没有实时时钟）。
  - raw 文件约有 5 分钟缓存，改动不会立刻出现在主页上。
  - 单张 SVG 体积要控制，重复图形用 `<defs>` + `<use>` 复用。目前最大的是 `hero-dark.svg`，约 326 KB。
  - 视口外的图片要滚到可见时才开始动画，入场动画不能依赖页面加载时刻。
  - 只在 Chrome 验证过，`foreignObject` 只有 Chrome 支持。

## 考虑的替代方案

- **第三方统计卡片服务**（例如 github-readme-stats）：风格不可控，依赖外部服务的可用性。
- **内联 SVG 或 HTML + CSS**：会被 GitHub 过滤。
- **视频或整页 GIF**：视频不会自动播放；GIF 体积大，文字会发糊。
