# 开启"减弱动态效果"后元素直接消失

## TL;DR

系统开启减弱动态效果后，标注文字看不见了。原因是元素的基础样式写的是动画起点（如 `opacity:0`），动画被关掉后就停在了起点。修复方法是基础样式写最终状态，`@keyframes` 只写 `from`。

**日期**: 2026-11-28
**症状**: macOS 开启"减弱动态效果"后，人物设定区的标注和引线消失。
**根因**: 早期写法把隐藏状态写在基础样式里，靠动画让元素显现。`Doc.render` 统一加的规则 `@media (prefers-reduced-motion: reduce){*{animation:none!important}}` 关掉动画后，元素就一直保持隐藏。
**修复**: 约定基础样式等于最终状态，`@keyframes x{from{...}}` 只描述起点，再配合 `animation-fill-mode: both`。`src/svg.ts` 里的 `BASE_CSS`（rise、fade 等）都按这个约定写。
**预防**: 新增动画后，在 reduced-motion 下检查一遍：Chrome DevTools → Rendering → Emulate CSS media feature `prefers-reduced-motion`。
