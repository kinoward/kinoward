# GitHub README 的 HTML 过滤规则

## 背景

个人主页就是 `kinoward/kinoward` 的 `README.md`。GitHub 渲染 Markdown 时会过滤 HTML，能用什么、不能用什么，直接决定了主页的实现方式（见 [ADR-0001](../../../design-docs/ADR-0001-svg-picture-profile.md)）。

## 结论

2026-11-28 实测，方法是用 `gh api markdown` 以 gfm 模式、`kinoward/kinoward` 上下文渲染。

**保留：**
- `<picture>` 加 `<source media="(prefers-color-scheme: dark)">`，会被渲染成 `<themed-picture>`，按访客的 GitHub 主题切换。
- `media` 里的 `max-width` 条件。
- `<a><img></a>` 整图链接。
- `<img>` 的 `width`、`height`、`align`，以及 `<div align="center">`。
- `<details>`、`<table>`。
- `id` 会自动加上 `user-content-` 前缀，`#projects` 这类页内锚点照样能跳转。

**去掉：**
- `style`、`class` 属性。
- 内联 `<svg>`。
- `<map>` / `<area>`，也就是图片热区，所以一张图只能整体链接到一个地址。
- `<video>` 的自动播放。

**其他：** 外部图片都会经过 GitHub 的 camo 代理。

## 适用条件

github.com 网页端的 README 和 Markdown 渲染。

## 验证方式

- `GITHUB_TOKEN=$(gh auth token) npm run preview`：`scripts/preview.ts` 调用 `POST /markdown` 渲染 README，生成 `preview/dark.html`、`preview/light.html`。
- 或者对一小段 HTML 单独测试：`gh api markdown -f mode=gfm -f context=kinoward/kinoward -f text='<picture>…</picture>'`。

## 失效条件

GitHub 调整过滤规则时失效。有疑问以线上主页的实际渲染为准。
