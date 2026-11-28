# 每天用 GitHub Actions 重新生成主页并提交回 main

## 状态

已接受（2026-11-28）

## 背景

主页展示加入 GitHub 的天数、活跃和归档公开仓库数、Stars、关注者，以及过去一年的 GitHub 贡献和 Vibe Usage 日历。每日构建用同一日期窗口更新两张年历，每张各输出深浅两版完整 SVG，并同步 README 中的图片说明。

用户一度不想要"每天生成新图"。后来了解到 songquanpeng 的主页用的是同一套机制（统计卡每天更新、项目表每周更新），最终选择保留每天自动更新。

## 决策

- 每天北京时间 08:00 自动更新 `main`。手动触发（`workflow_dispatch`）时更新选定的分支，选择标签会跳过生成。
- 推送到 `main` 时，仅[工作流](../../.github/workflows/profile.yml)的 `on.push.paths` 所列路径会触发更新。只改 `docs/` 或 `README.md` 不触发。
- 权限只开 `contents: write`，用 `concurrency` 保证同一分支最多有一次更新正在运行。
- GitHub 数据使用工作流默认的 `GITHUB_TOKEN` 拉取。[GitHub 数据来源](../references/research/2026-11-28-v1/github-data-sources.md)
- Vibe Usage 的账号密钥保存在仓库 Actions Secret `VIBE_USAGE_API_KEY`，工作流在生成步骤读取。缺少密钥或用量接口报错时，本次构建失败，已发布的主页保留。本地预览和日统计口径见[开发说明](../DEVELOPMENT.md#token-用量)。
- 只有 `assets/profile/` 或 `README.md` 有变化时，才以 `github-actions[bot]` 身份提交并推送。
- 如果生成期间远端分支有新提交，工作流会从最新提交重装依赖、重新生成，再正常推送。生成和推送最多尝试三次，仍有冲突则本次运行失败。

## 影响

- 加入 GitHub 的天数每天递增，因此正常更新时，`main` 每天大约多一条 `chore(profile): refresh generated profile` 机器人提交。
- `main` 不能开"必须通过 PR 合并"的保护，否则推送会失败（见 [排障条目](../troubleshooting/ci-cd/actions-push-rejected-by-branch-protection.md)）。用户已删除 `main` 的全部分支保护。
- 用 `GITHUB_TOKEN` 推送的提交不会再触发 workflow，不会循环运行。
- 每天的机器人提交同时让仓库保持活动，避免 GitHub 因 60 天无活动停用定时任务（见 [DEVELOPMENT.md 已知限制](../DEVELOPMENT.md#已知限制)）。

## 考虑的替代方案

- **生成结果推到单独的 output 分支**：不用动 `main` 的保护，但 README 要改为引用该分支的图片，还要多写代码。未选。
- **动态数据改成固定文字，不再自动更新**：用户了解机制后放弃了这个方案。
- **把 Actions 加进保护规则的绕过名单**：不确定是否支持，而且仍然要改仓库设置。未选。
