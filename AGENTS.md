# AGENTS.md

本文件是项目级路由入口。先按任务读取这里，再进入 [docs/AGENTS.md](docs/AGENTS.md)。

> **阶段**: ACTIVE
> **聚焦**: GitHub 个人主页生成器（`kinoward/kinoward`）/ 文档治理
> **状态快照**: [docs/product-specs/project-status.md](docs/product-specs/project-status.md)
> **规则**: 以本文件与 `docs/` 规则为准

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [CLAUDE.md](CLAUDE.md) - 只含 `@AGENTS.md`
- [docs/AGENTS.md](docs/AGENTS.md) - 文档：开发说明、治理规则、设计决策、排障、调研、项目状态
- `profile.config.ts` - 自我介绍、分组项目清单、私有项目汇总和鸣谢文案
- `src/` - 生成器源码（数据拉取、图标顺序、图表、字体子集、README 输出）
- `scripts/` - 字体下载、项目与周统计测试、预览、截图及旧版精灵图脚本
- `assets/` - 鸣谢图标及来源（`icons/`）、生成的主页图片（`profile/`）与旧版角色素材（`kino/`）
- `README.md` - 生成的 GitHub 主页内容，不要手改
- `.github/workflows/profile.yml` - 每天自动重新生成主页
- `VERSION`、`CHANGELOG.md` - 版本基线，仅供 `validate.sh` 校验，见 [文档体系部署范围](docs/design-docs/docs-only-harness.md)

目录索引变化时，必须同步更新本区块；含目录、文件或能力部署清单变化。

## 已部署能力

只部署了大禹治库的文档体系（`core`、`ai.execution`、`ai.memory`、`knowledge.*`、`project.context`），没有提交格式校验、`.gitignore` 管理和 GitHub Issue / PR / 分支保护 / 发布能力。原因和升级注意事项见 [文档体系部署范围](docs/design-docs/docs-only-harness.md)。

检查脚本需手动运行，用法见 [docs/harness/sensors/scripts/AGENTS.md](docs/harness/sensors/scripts/AGENTS.md)。

## 当你修改主页内容或生成器

> 触发：改文案、项目清单、模板、动画或自动更新
- 读取 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- 改视觉或文案前读 [docs/product-specs/design-direction.md](docs/product-specs/design-direction.md)；改 README 结构或 SVG 前读 [docs/references/research/2026-11-28-v1/AGENTS.md](docs/references/research/2026-11-28-v1/AGENTS.md)
- 遇到问题先查 [docs/troubleshooting/AGENTS.md](docs/troubleshooting/AGENTS.md)
- `README.md` 与 `assets/profile/` 由 `npm run build` 生成；改配置或模板后重新生成，不要手改
- 推送改动后，可按[每日自动更新](docs/design-docs/daily-actions-regeneration.md#决策)核对触发条件和提交行为

## 当你准备提交代码

> 触发：每次 git commit 前
- 提交信息使用 Conventional Commits，与现有历史一致；本项目没有 commit-msg hook，不做机械校验
- 固定格式提交信息可由 `docs/harness/sensors/scripts/dayu-format.mjs commit-message ...` 生成，不让模型自由拼写格式

## 当你开始 AI 主导任务

> 触发：AI 接手实现或执行
- 读取 `docs/harness/guides/ai-execution.md`
- 读取 `docs/harness/guides/ai-memory.md`

## 当你查阅知识库与项目上下文

> 触发：理解背景、排障、技术选型、项目文案
- 从 [docs/AGENTS.md](docs/AGENTS.md) 进入 `design-docs/`、`troubleshooting/`、`references/research/`、`product-specs/`

## 当你维护文档与约束

> 触发：新增、修改、删除文档
- 先读 [docs/harness/maintenance.md](docs/harness/maintenance.md)
