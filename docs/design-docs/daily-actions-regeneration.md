# 每日自动更新

## 状态

已接受，2026-12-24 核对[主页工作流](../../.github/workflows/profile.yml)和[隐私检查](../../.github/workflows/privacy.yml)

## 背景

主页需要每天移动 365 天统计窗口，保留人工维护的项目简介和鸣谢顺序。自动更新只发布 README 和 SVG。[开发数据](../development/statistics.md)定义统计口径。

## 决策

| 触发方式 | 行为 |
| --- | --- |
| 定时 | 每天 UTC 00:00 计划运行，折合北京时间 08:00，实际启动时间可能延迟 |
| 推送 | 仅 `main` 命中 `on.push.paths` 时更新主页。覆盖配置、`src/**`、字体和隐私检查脚本、源图标、依赖清单、锁文件和主页工作流 |
| 手动更新 | 选择 `main` 时运行。选择其他分支或标签会跳过主页构建和发布 |
| 隐私检查 | 分支推送、PR 和手动检查触发独立的只读工作流。无需 npm 依赖或 Vibe Usage 密钥。机器人推送的例外见下文 |

### 取数与生成

1. `build` 只有 `contents: read`。GitHub 环境 `profile` 只允许分支 `main`。取数步骤将环境密钥 `PROFILE_VIBE_USAGE_API_KEY` 映射到进程变量 `VIBE_USAGE_API_KEY`，本地构建也读取该变量。旧的仓库级密钥已移除，请勿在仓库级创建同名密钥。
2. 先扫描代码，再由 [snapshot.ts](../../src/snapshot.ts) 读取 GitHub 和 Vibe Usage。仅此步骤向进程传入两项取数凭据。取数失败会中止构建。该模块在安装 npm 依赖前运行，只能引用 Node 内置模块和不带外部依赖的本项目代码。
3. 运行 `npm ci --ignore-scripts`、`npm run build:offline`。使用缓存的 npm 包和字体，缺少字体时仍需下载。每日数据快照只留在当前运行器的本地目录。
4. 暂存生成结果，执行[隐私检查](../development/privacy.md)和[主页测试](../../scripts/profile.test.ts)，核对公开仓库筛选、项目数量和链接。有变化才把 README 和 SVG 作为公开产物传给发布任务，保留一天。不要向产物中加入缓存、预览或调研数据。

### 发布与分支保护

只有 `publish` 获得 `contents: write`。它在干净的运行器上按产物 ID 下载本次结果，只复制 README 和 SVG，不执行项目脚本，也不接触取数密钥。工作流依赖固定到完整提交 SHA。

机器人使用内置 `GITHUB_TOKEN` 推送。[GitHub 不会为这次推送再次触发工作流](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)。核对机器人提交时，在 `Update profile` 的 `build` 任务里查看 `Build, test and scan the public files` 步骤。

工作流按引用串行运行。发布期间如果只有 `docs/`、根目录 `AGENTS.md` 或 `CLAUDE.md` 有变化，就基于最新提交再次尝试普通推送，最多三次。其他文件变化会使本次结果失效。例如，单独推送根目录的 `llms.txt` 不会触发构建，但会使基于旧提交、尚未发布的构建结果失效。需要时在最新 `main` 上手动运行一次。

[主分支规则](https://github.com/kinoward/kinoward/rules)禁止删除和强制推送，允许机器人正常快进。仓库已开启 Dependabot 告警和安全更新，修复 PR 需要审阅。密钥扫描和推送保护与本项目的隐私检查同时生效。

## 影响

只改文档、README、已生成的 SVG、预览或测试脚本时，推送不会触发主页构建。文档检查仍需手动运行。发布后检查 Actions 和机器人提交，再同步本地分支。没有产物变化时会跳过发布。推送被拒时参考 [GH006 排障](../troubleshooting/ci-cd/actions-push-rejected-by-branch-protection.md)。

## 考虑的替代方案

单独的输出分支需要调整 README 图片地址、发布目标和预览校验。静态快照不会随日期更新。当前保留同分支自动生成。
