# 原生项目列表与自包含 SVG

## 状态

已接受，2026-12-12 更新

## 背景

GitHub 会清洗 README 里的 HTML。正文、项目链接和折叠说明需要在脚本不可用时继续工作，统计卡和鸣谢图标需要适配主题与栏宽。

## 决策

- 自我介绍、分组项目和鸣谢语保留为可选取的文字。项目引用规则见[项目清单](../development/projects.md)。统计说明使用原生 `details`。
- 使用 `picture` 切换主题。统计卡和三组 AI 图标在视口宽度不超过 680 像素时选择窄屏图片。两个趋势图共用一张 SVG，采用相同的日期窗口。图片内嵌所需字形，避免依赖外部字体。
- 通过 [SVG 的 view 元素](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/view) 给每个图标划分独立区域。引用形式为 `tools.svg#nvidia`，每个 `img` 保留独立的 `alt` 和 `title`。正方形图集允许只设宽度，由浏览器按比例确定高度。
- [profileAssets](../../profile.config.ts) 统一生成主分支的直连地址。[预览脚本](../../scripts/preview.ts)将清洗后的地址映射回本地，保留主题内的窄屏条件。性能依据见[图片加载对照](../references/research/2026-12-12-v2/readme-delivery.md)。

## 影响

同一份图集可以随栏宽换行、显示各自的名称，更新一枚图标时会重新缓存整张图。主分支直连避免图片逐个重定向，但历史提交和其他分支也引用当前主分支的图片。发布后要同时核对缓存与[线上图片样式](../troubleshooting/svg-rendering/readme-images.md)。

## 考虑的替代方案

逐项生成图片会增加网络请求，长仓库名也难以自然换行。把整页做成单图会失去项目的独立链接。当前方案保留原生文字，把需要控制图形或字体的部分交给 SVG。
