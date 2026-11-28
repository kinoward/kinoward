# docs/design-docs/AGENTS.md

设计决策：每篇记录一个影响项目结构或技术方向的决策，写明背景、决策、影响和放弃的方案。新文档按 [decision-template.md](decision-template.md) 写，文件名用描述决策内容的 kebab-case，不加编号前缀，标题也不加编号；废弃的移入 `archive/`。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [decision-template.md](decision-template.md) - 决策文档模板
- [svg-picture-profile.md](svg-picture-profile.md) - 主页由深浅两版自包含 SVG 组成，README 用 `<picture>` 切换
- [daily-actions-regeneration.md](daily-actions-regeneration.md) - 每天北京时间 08:00 自动生成并提交回 `main`，因此 `main` 不能开"必须走 PR"的保护
- [docs-only-harness.md](docs-only-harness.md) - 只部署大禹治库的文档体系，没有提交钩子和 `.gitignore` 管理
