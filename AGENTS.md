# AGENTS.md

本文件是项目级路由入口。先按任务读取这里，再进入 [docs/AGENTS.md](docs/AGENTS.md) 或已启用能力模块的文档。
> **阶段**: ACTIVE
> **聚焦**: GitHub 个人主页生成器（`kinoward/kinoward`）/ 文档治理
> **状态快照**: [docs/product-specs/project-status.md](docs/product-specs/project-status.md)
> **规则**: 以本文件与 `docs/` 规则为准

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [CLAUDE.md](CLAUDE.md) - 任务路由入口
- [docs/AGENTS.md](docs/AGENTS.md) - core docs 目录索引
- [docs/harness/AGENTS.md](docs/harness/AGENTS.md) - core：规则、反馈检查、维护流程
- [docs/design-docs/AGENTS.md](docs/design-docs/AGENTS.md) - 默认：ADR 与设计决策
- [docs/exec-plans/AGENTS.md](docs/exec-plans/AGENTS.md) - core：执行计划
- [docs/generated/AGENTS.md](docs/generated/AGENTS.md) - core：自动生成资料索引
- [docs/product-specs/AGENTS.md](docs/product-specs/AGENTS.md) - 默认：产品规格和项目上下文
- [docs/references/AGENTS.md](docs/references/AGENTS.md) - 默认：外部资料和研究索引
- [docs/troubleshooting/AGENTS.md](docs/troubleshooting/AGENTS.md) - 默认：排障知识库
- [docs/archive/AGENTS.md](docs/archive/AGENTS.md) - 默认：历史归档
- `profile.config.ts` - 项目：主页文案、项目清单、技术栈等手写内容
- `src/` - 项目：生成器源码（数据拉取、各区块 SVG、字体子集、README 输出）
- `scripts/` - 项目：字体下载、精灵图、预览与截图脚本
- `assets/` - 项目：角色素材（`kino/`）与生成的主页图片（`profile/`）
- `README.md` - 项目：生成的 GitHub 主页内容，不要手改
- `.github/workflows/profile.yml` - 项目：每天自动重新生成主页
- `VERSION`、`CHANGELOG.md` - 版本基线，与 `package.json` 的 `version` 保持一致（`validate.sh` 会校验）

目录索引变化时，必须同步更新本区块；含目录、文件或能力部署清单变化。

## 已部署能力

本项目只部署了大禹治库的文档体系：`core`、`ai.execution`、`ai.memory`、`knowledge.*`、`project.context`。

另外按大禹治库的初始化基线补了版本文件（`VERSION`、`CHANGELOG.md`、`package.json` 的 `version`，均为 `0.1.0`），只用于 `validate.sh` 的版本一致性校验，主页生成器不读取它们。

未部署：提交格式校验（husky、commitlint）、`.gitignore` 管理，以及 GitHub Issue / PR / 分支保护 / 仓库设置 / 发布能力。需要时重新运行大禹治库追加。

## 机械化检查

以下脚本需要手动运行，没有接入 Git hooks 或 CI：

- 文档治理完整性诊断：`docs/harness/sensors/scripts/audit.sh`
- 变更后状态校验：`docs/harness/sensors/scripts/validate.sh`
- AGENTS 索引一致性检查：`docs/harness/sensors/scripts/check-consistency.sh`

## 使用顺序

- 项目总入口：本文件
- docs 结构入口：[docs/AGENTS.md](docs/AGENTS.md)
- harness 治理入口：[docs/harness/AGENTS.md](docs/harness/AGENTS.md)
- guides 规则索引：[docs/harness/guides/AGENTS.md](docs/harness/guides/AGENTS.md)
- sensors 检查索引：[docs/harness/sensors/AGENTS.md](docs/harness/sensors/AGENTS.md)
- 文档维护规范：[docs/harness/maintenance.md](docs/harness/maintenance.md)

## 当你修改主页内容或生成器

> 触发：改文案、项目清单、模板、动画或自动更新
- 读取 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- 改视觉或文案前读 [docs/product-specs/design-direction.md](docs/product-specs/design-direction.md)；改 README 结构或 SVG 前读 [docs/references/research/2026-11-28-v1/AGENTS.md](docs/references/research/2026-11-28-v1/AGENTS.md)
- 遇到问题先查 [docs/troubleshooting/AGENTS.md](docs/troubleshooting/AGENTS.md)
- `README.md` 与 `assets/profile/` 由 `npm run build` 生成；改配置或模板后重新生成，不要手改
- 推送到 `main` 后 `.github/workflows/profile.yml` 会重新生成并提交

## 当你准备提交代码

> 触发：每次 git commit 前
- 提交信息使用 Conventional Commits，与现有历史一致；本项目没有 commit-msg hook，不做机械校验
- 读取 `docs/harness/guides/ai-execution.md`
- 固定格式提交信息可由 `docs/harness/sensors/scripts/dayu-format.mjs commit-message ...` 生成，不让模型自由拼写格式

## 当你开始 AI 主导任务

> 触发：AI 接手实现或执行
- 读取 `docs/harness/guides/ai-execution.md`
- 读取 `docs/harness/guides/ai-memory.md`

## 当你查阅知识库与项目上下文

> 触发：理解背景、排障、技术选型、项目文案
- 进入 `docs/design-docs/`、`docs/troubleshooting/`、`docs/references/research/`
- 进入 `docs/product-specs/` 或 `docs/archive/`
- 自动生成资料进入 `docs/generated/`，确认后再沉淀到长期目录

## 当你维护文档与约束

> 触发：新增、修改、删除文档
- 先读 [docs/harness/maintenance.md](docs/harness/maintenance.md)
