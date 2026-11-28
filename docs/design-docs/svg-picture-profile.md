# 用 `<picture>` 加自包含动画 SVG 渲染主页

## 状态

已接受（2026-11-28）

## 背景

GitHub 只把 `kinoward/kinoward` 仓库的 `README.md` 显示在个人主页上，而且会过滤 README 里的 HTML：`style`、`class`、内联 `<svg>`、图片热区和视频自动播放都会被去掉（见 [README 过滤规则](../references/research/2026-11-28-v1/github-readme-sanitizer.md)）。

设计要求是：动画多、活泼，深色版 SpaceX 风、浅色版 Tesla 风，并跟随访客的 GitHub 主题切换（见 [设计方向](../product-specs/design-direction.md)）。

## 决策

- 每个区块生成独立 SVG，深浅各一版，写到 `assets/profile/{name}-{dark|light}.svg`。作品区把标题和各项目行分别制图，让每行都能拥有自己的仓库链接。
- GitHub 贡献与 Token 各使用一张完整 SVG。每个主题共两张年历图片，各自包含年度总量、图例、七行日期格和跨格扫光。文档内的方格共享坐标系，README 中每张年历只有一个 `img`。用户选择在图中阅读年度趋势，取消逐日悬停提示。[逐日图片的历史性能对照](../troubleshooting/svg-rendering/animated-calendar-repaint.md)
- `README.md` 用 `<picture>` + `<source media="(prefers-color-scheme: dark)">` 切换深浅版本；需要跳转的图片外面包 `<a>`。
- 首屏、年历和联系区的动画采用 SVG 内部的 CSS `@keyframes`，基础样式保留最终状态。开启“减弱动态效果”后显示静止画面。页尾图标保持静态。
- 字体只把用到的字形子集化后以 base64 `@font-face` 嵌入，位图以 data URI 嵌入。SVG 当图片显示时不能加载任何外部资源。
- 以上全部由 `src/build.ts` 生成，`README.md` 和 `assets/profile/` 不手改。

## 影响

- 正面：主页从仓库读取预先生成的深浅两版图片，颜色、字体和动效由本项目控制。GitHub 和 Vibe Usage 数据仅在构建时拉取。
- 负面：
  - README 外层链接能让整张图响应点击。单张 SVG 内的区域无法各自跳转，数字也只能随构建更新。[缓存和浏览器验证范围](../DEVELOPMENT.md#已知限制)
  - 单张 SVG 体积要控制，重复图形用 `<defs>` + `<use>` 复用。目前最大的是 `hero-dark.svg`，约 326 KB。
  - 视口外的图片要滚到可见时才开始动画，入场动画不能依赖页面加载时刻。

## 考虑的替代方案

- **第三方统计卡片服务**（例如 github-readme-stats）：风格不可控，依赖外部服务的可用性。
- **内联 SVG 或 HTML + CSS**：会被 GitHub 过滤。
- **视频或整页 GIF**：视频不会自动播放；GIF 体积大，文字会发糊。
