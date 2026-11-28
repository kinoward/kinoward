# docs/design-docs/AGENTS.md

本目录包含架构与设计决策记录。每个 ADR 记录一个影响项目结构或技术方向的关键决策。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [adr-template.md](adr-template.md) - ADR 模板
- [ADR-0001-svg-picture-profile.md](ADR-0001-svg-picture-profile.md) - 用 `<picture>` 加自包含动画 SVG 渲染主页
- [ADR-0002-daily-actions-regeneration.md](ADR-0002-daily-actions-regeneration.md) - 每天用 GitHub Actions 重新生成并提交回 main
- [ADR-0003-docs-only-harness.md](ADR-0003-docs-only-harness.md) - 只部署大禹治库的文档体系
- `ADR-*.md` - 项目新增决策记录

目录索引变化时，必须同步更新本区块；含目录、文件或能力部署清单变化。

## ADR 模板

参见 [adr-template.md](adr-template.md)。

## 活跃 ADR

- ADR-0001：主页由 `src/build.ts` 生成深浅两版 SVG，README 用 `<picture>` 切换
- ADR-0002：每天北京时间 08:00 自动更新，`main` 不能开"必须走 PR"的保护
- ADR-0003：没有提交钩子和 `.gitignore` 管理，不要直接重跑 `scaffold.sh --apply`

## 已废弃 ADR

<!-- 已废弃的 ADR 移入 archive/ -->
