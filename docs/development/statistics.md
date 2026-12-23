# 开发数据

[日期窗口](../../src/year-window.ts)按新加坡日期取快照生成当天及之前 364 天，周日开始一周，首尾周只计算范围内的日期。[统计卡](../../src/sections/telemetry.ts)将两组数据按同一日期序列汇总。

- [GitHub 数据](../../src/data.ts)按仓库读取提交、PR、Issue、评审和建仓记录。只有 GitHub 明确标记为 `PUBLIC` 的仓库才计入统计，包括对他人公开仓库的贡献。按 `occurredAt` 的 UTC 日期汇总，提交取 `commitCount`，其他记录每条计一次。图表总数是五类贡献之和，活跃天数是贡献大于零的日期数。
- Stars 汇总本人拥有的非 fork 公开仓库，包含已归档仓库。项目标题旁的计数只统计实际列出的条目。

## Token 用量

[用量读取器](../../src/vibe-usage.ts)以 30 天为一段查询 Vibe Usage，最后一段截至本次取数时刻。合计包含输入、输出、推理、缓存读取及单独记录的 5 分钟和 1 小时缓存写入。旧记录已将写入计入输入。无同步记录的日期按零计算，接口失败会中止构建。

用量缓存只保留每日值、总量和排名前三的有效模型标识及其合计。标识限 1 至 80 个字符，以英文字母或数字开头，其余可含英文字母、数字、点、下划线和连字符。不符合条件的用量仍计入占比分母。发布前也要检查自定义模型名是否可公开。字段定义见 [Vibe Usage 的 UsageBucket](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Models/UsageBucket.swift)。

## 从取数到图表

1. [快照入口](../../src/snapshot.ts)在线调用 `fetchData`，离线读取上次快照。离线构建不会把日期窗口移到今天。仅接受带有 `scope: 'public-repositories'` 的快照，旧缓存须[重新取数](../DEVELOPMENT.md#修改并生成)。
2. `publicContributions` 按日期窗口查询 GraphQL，未发生贡献的日期记为零。达到仓库分组上限或返回结果还有下一页时，将日期范围拆成两段重查。若单日仍超出上限则中止构建。
3. 变更展示口径时一起核对统计卡中的 `renderActivity`、替代文字 `chartSummary` 和展开说明 `notes`。本地缺少用量密钥可以只显示 GitHub 数据，[每日工作流](../design-docs/daily-actions-regeneration.md#取数与生成)要求两路数据齐全。

[主页测试](../../scripts/profile.test.ts)检查跨周和闰日的汇总结果，确保周合计与逐日之和相同。它没有请求真实接口，也不校验模型占比。按[验证步骤](../DEVELOPMENT.md#验证改动)检查日期、两栏数值及窄屏显示。
