# CSS 动画的 transform 覆盖了 SVG 的 transform 属性

## TL;DR

跑马灯整条看不见。原因是同一个元素既有 `transform="translate(...)"` 属性，又有 CSS transform 动画，CSS 会覆盖属性，定位就丢了。修复方法是外面再包一层 `<g>` 专门负责定位。

**日期**: 2026-11-28
**症状**: 数据区底部的技术栈跑马灯不显示。元素在 DOM 里存在，但被画到了 y=0 附近，超出了可见区域。
**根因**: SVG 的 `transform` 属性是表现属性，优先级低于 CSS。`.tick` 的 `@keyframes` 设置了 `transform: translateX(...)`，生效后整个替换了 `translate(0 520)`。
**修复**: 定位和动画分成两层：`<g transform="translate(0 ${tickY})"><g class="tick">…</g></g>`，见 `src/sections/telemetry.ts`。
**预防**: 带 CSS transform 动画的元素不写 `transform` 属性，定位交给外层 `<g>`。`transform-box`、`transform-origin` 写在动画元素自己身上。
