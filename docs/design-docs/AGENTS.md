# docs/design-docs/AGENTS.md

架构与设计决策记录。每个 ADR 记录一个影响项目结构或技术方向的决策；新 ADR 按 [adr-template.md](adr-template.md) 编号为 `ADR-XXXX-<slug>.md`，废弃的移入 `archive/`。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [adr-template.md](adr-template.md) - ADR 模板
- [ADR-0001-svg-picture-profile.md](ADR-0001-svg-picture-profile.md) - 主页由深浅两版自包含 SVG 组成，README 用 `<picture>` 切换
- [ADR-0002-daily-actions-regeneration.md](ADR-0002-daily-actions-regeneration.md) - 每天北京时间 08:00 自动生成并提交回 `main`，因此 `main` 不能开"必须走 PR"的保护
- [ADR-0003-docs-only-harness.md](ADR-0003-docs-only-harness.md) - 只部署大禹治库的文档体系，没有提交钩子和 `.gitignore` 管理
