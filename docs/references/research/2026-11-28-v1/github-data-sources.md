# 主页数据来源与口径

## 背景

主页上的数字都在生成时从 GitHub API 拉取（`src/data.ts`），每天由 Actions 更新（见 [ADR-0002](../../../design-docs/ADR-0002-daily-actions-regeneration.md)）。下面记录各项数据的口径和已知差异。

## 结论

- **贡献日历**：GraphQL 的 `user.contributionsCollection.contributionCalendar`。总数包含公开主页上显示的私有贡献数，已核对：公开主页显示 3,261，接口返回的数字与之一致。用默认的 `GITHUB_TOKEN` 就能拿到，不需要 PAT。
- **Stars**：只统计非 fork 的公开仓库。
- **语言占比**：把非 fork 仓库的 `languages` 字节数加总，取前 5。
- **公开仓库数**：包含 fork，和主页上显示的一致。
- **关注者**：REST 和 GraphQL 都返回 20，GitHub 侧边栏却显示 21（2026-11-28）。差异出在 GitHub 那边，没有解决。
- **最近动态**：用 REST `/users/{login}/events/public`。payload 有几个坑，见 [排障条目](../../../troubleshooting/github-api/events-api-payload-gaps.md)。
- **参考做法**：`songquanpeng/songquanpeng` 也是用定时 Actions 生成后提交回仓库，统计卡每天更新，项目表每周更新。

## 适用条件

公开账号 `kinoward`，使用默认的 `GITHUB_TOKEN`。

## 验证方式

- `GITHUB_TOKEN=$(gh auth token) npm run build`：拉取真实数据并写入 `.cache/data.json`。
- 把其中的数字和 github.com/kinoward 页面上显示的逐项对比。

## 失效条件

GitHub 改变私有贡献的公开展示规则、调整 API 字段，或者账号改成不公开私有贡献时失效。
