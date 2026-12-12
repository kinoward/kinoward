# 用 GitHub Markdown 和自包含 SVG 渲染主页

## 状态

已接受，2026-12-12 更新

## 背景

首页需要原生的项目链接和折叠说明，还需要并排的周趋势图及带品牌标识的鸣谢。GitHub 会过滤内联 SVG、脚本和自定义样式，详见 [README 过滤规则](../references/research/2026-11-28-v1/github-readme-sanitizer.md)。

## 决策

- 自我介绍、项目列表和感谢语用可选取的文字。每个公开项目只有名称指向仓库，私有条目用加粗名称和锁标记。
- 个人标识、开发数据、项目计数和三行 AI 图标由生成器绘制。README 用 `<picture>` 选择深浅主题，开发数据和 AI 图标另有窄屏版本。
- 两张统计卡共用一张 SVG 和同一日期窗口。字体只嵌入用到的 Noto Sans SC 字形，三组 AI 图标各自嵌入主题图。
- 混排图标共享一个自包含 SVG。每枚图标通过 [SVG 的 view 元素](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/view) 定义一个正方形区域。README 中的 `<img src="assets/profile/tools.svg#nvidia">` 只显示该区域，保留各自的 `alt`、`title` 和自然换行。图集本身也保持正方形，避免 GitHub 的自动高度样式压扁图标。
- README 通过原生 `<details>` 提供统计说明。生成方法见[开发说明](../DEVELOPMENT.md)。

## 影响

GitHub 直接呈现正文和项目列表，读者可以复制名称、搜索项目、点开公开仓库。浏览器只需下载一份混排图集，图标更新后整份图集会重新缓存。统计卡是静态图片，无法保留原型的脚本悬停和键盘联动。图表数据随[每日构建](daily-actions-regeneration.md)刷新。

## 考虑的替代方案

旧版为每个项目生成一张整行图片。采用原生列表可让长仓库名在手机上自然换行，也能避免误给私有项目添加图片链接。第三方统计卡无法复用当前的 Token 计算口径。
