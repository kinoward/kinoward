# GitHub 个人主页生成器

`kinoward/kinoward` 的 [README.md](README.md) 是公开主页，由生成器写入。先读本页，再按 [文档导航](docs/AGENTS.md) 选择任务所需的说明。首次使用从 [快速上手](docs/DEVELOPMENT.md#快速上手) 开始。

## 目录索引

- [AGENTS.md](AGENTS.md) - 项目入口与任务规则
- [CLAUDE.md](CLAUDE.md) - 指向本文件
- [docs/AGENTS.md](docs/AGENTS.md) - 开发、设计、排障、维护和历史归档
- [profile.config.ts](profile.config.ts) - 账号、文案、项目分组、私有项目汇总和图片地址
- [src/](src/) - 数据读取、图标顺序、SVG 和 README 生成器
- [scripts/](scripts/) - 暂存区隐私检查、字体下载、测试、预览和截图
- [assets/](assets/) - 源图标和许可证在 `icons/`，生成的 SVG 在 `profile/`
- [README.md](README.md) - 生成的个人主页，禁止手改
- [.gitignore](.gitignore) - 排除本地缓存、预览、凭据和调研数据
- [.github/workflows/profile.yml](.github/workflows/profile.yml) - 仅在 `main` 生成和发布主页
- [.github/workflows/privacy.yml](.github/workflows/privacy.yml) - 分支推送和 PR 的只读隐私检查
- [package.json](package.json)、[package-lock.json](package-lock.json) - 命令、运行环境和依赖
- [VERSION](VERSION)、[CHANGELOG.md](CHANGELOG.md) - 文档检查使用的版本基线，见[部署范围](docs/design-docs/docs-only-harness.md)

目录、文件或已部署能力变化时，同步更新对应层级的索引。

## 开始 AI 任务

> 触发：AI 接手或继续执行任务

先读 [执行规则](docs/harness/guides/ai-execution.md) 和 [项目记忆](docs/harness/guides/ai-memory.md)。检查工作树和已有差异，保留无关改动。当前状态见[项目状态](docs/product-specs/project-status.md)。

## 修改主页或生成器

> 触发：修改文案、项目、图标、统计、渲染或自动更新

- 先读[开发说明](docs/DEVELOPMENT.md)。改内容或视觉时读[设计方向](docs/product-specs/design-direction.md)，改 README 结构或 SVG 时读[渲染决策](docs/design-docs/svg-picture-profile.md)和[实测记录](docs/references/research/AGENTS.md)。
- 配置也会公开。添加私有项目之前，按[项目清单](docs/DEVELOPMENT.md#项目清单)确认可披露的名称和简介。
- 修改配置或模板后运行 `npm run build`，不要手改 `README.md` 或 `assets/profile/`。根据影响范围运行[测试与预览](docs/DEVELOPMENT.md#验证改动)。
- 遇到问题先查[排障索引](docs/troubleshooting/AGENTS.md)。修改工作流或检查推送结果时参考[每日自动更新](docs/design-docs/daily-actions-regeneration.md)。

## 维护文档与约束

> 触发：新增、修改、移动或删除文档

先读[文档维护规范](docs/harness/maintenance.md)。历史资料只用于查证，现行规则以本文件和活动文档为准。文档检查脚本须手动运行，见[脚本索引](docs/harness/sensors/scripts/AGENTS.md)。

## 提交代码

> 触发：每次 git commit 前

暂存后运行 `npm run check:privacy`，确认不含本地快照、凭据或未获准披露的资料。新克隆或修改检查脚本时，参见[确认本地钩子](docs/DEVELOPMENT.md#确认本地钩子)。

遵循 Conventional Commits。固定格式用 `node docs/harness/sensors/scripts/dayu-format.mjs commit-message --type docs --scope profile --subject 'update the development guide'` 生成，按实际改动替换参数。
