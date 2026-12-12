# 第一版 GitHub Markdown 过滤实测

> 2026-11-28 使用 GitHub Markdown 接口，以 GFM 模式和本仓库为上下文测得。现版的实际用法见[渲染决策](../../design-docs/svg-picture-profile.md)。

当时保留了 `picture`、深浅主题和 `max-width` 媒体条件，图片外的链接、尺寸、对齐属性以及 `details` 和 `table`。元素 ID 会加上 `user-content-` 前缀。Markdown 接口把主题图片包在 `themed-picture` 中。

当时会过滤作者自定义的 `style`、`class`、内联 SVG、图片热区与视频自动播放。外部图片的代理和跳转依地址而异，需要检查实际请求。

重新判断某种写法时，可在临时样例中单独验证 HTML 过滤，再核对线上页面。脚本生成的本地预览不能复现 GitHub 的全部页面样式。
