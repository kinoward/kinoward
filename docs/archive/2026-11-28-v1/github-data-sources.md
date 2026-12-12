# 第一版 GitHub 数据口径

> 2026-11-28 的观察，仅供追溯。当前的[项目清单](../../DEVELOPMENT.md#项目清单)和[开发数据](../../DEVELOPMENT.md#开发数据)以生成器为准。

- 贡献日历使用 GraphQL 的 `contributionsCollection.contributionCalendar`。当时默认工作流令牌读取到的 3,261 次贡献与个人主页一致，包含对外可见的受限贡献计数。
- 当时统计公开仓库总数时包含 fork。Stars 和前五种语言只统计非 fork 的公开仓库，语言按字节数排序。
- REST 与 GraphQL 均返回 20 名关注者，侧栏显示 21 名。差异原因当时未确认。
- 早期公开动态列表还使用过 REST 事件接口。其字段和顺序的限制见[历史排障记录](github-api/events-api-payload-gaps.md)。
