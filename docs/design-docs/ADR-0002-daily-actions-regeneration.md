# ADR-0002：每天用 GitHub Actions 重新生成主页并提交回 main

## 状态

已接受（2026-11-28）

## 背景

主页要展示 Stars、关注者、贡献日历、语言占比、最近动态和"T+ 天数"。SVG 显示时不能取数据，数据只能在生成时写进图片。

用户一度不想要"每天生成新图"。后来了解到 songquanpeng 的主页用的是同一套机制（统计卡每天更新、项目表每周更新），最终选择保留每天自动更新。

## 决策

`.github/workflows/profile.yml`：

- 触发条件：
  - 每天 `0 0 * * *`，即北京时间 08:00。
  - 手动触发（`workflow_dispatch`）。
  - 推送到 `main` 且改到配置、源码、素材、依赖或 workflow 本身。
- 权限只开 `contents: write`，用 `concurrency` 保证同一时间只有一个运行。
- 数据用默认的 `GITHUB_TOKEN` 拉取，不需要 PAT（口径见 [GitHub 数据来源](../references/research/2026-11-28-v1/github-data-sources.md)）。
- 只有 `assets/profile/` 或 `README.md` 有变化时，才以 `github-actions[bot]` 身份提交并推送。

## 影响

- `main` 每天大约多一条 `chore(profile): refresh generated profile` 机器人提交。"T+ 天数"每天都变，所以几乎每天都会提交。
- `main` 不能开"必须通过 PR 合并"的保护，否则推送会失败（见 [排障条目](../troubleshooting/ci-cd/actions-push-rejected-by-branch-protection.md)）。用户已删除 `main` 的全部分支保护。
- 用 `GITHUB_TOKEN` 推送的提交不会再触发 workflow，不会循环运行。
- 每天的机器人提交同时让仓库保持活动，避免 GitHub 因 60 天无活动停用定时任务（见 [DEVELOPMENT.md 已知限制](../DEVELOPMENT.md#已知限制)）。

## 考虑的替代方案

- **生成结果推到单独的 output 分支**：不用动 `main` 的保护，但 README 要改为引用该分支的图片，还要多写代码。未选。
- **动态数据改成固定文字，不再自动更新**：用户了解机制后放弃了这个方案。
- **把 Actions 加进保护规则的绕过名单**：不确定是否支持，而且仍然要改仓库设置。未选。
