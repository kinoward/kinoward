# 文档维护规范

> 新增、修改、归档或删除项目文档与约束时读取。维护规则和检查脚本随仓库提供。

## 单一事实源

先查原文。每件事只在对应文档完整说明，其他位置用简短链接指向它。

| 要维护的内容 | 归属 |
| --- | --- |
| 文案、公开项目分组与简介 | [主页配置](../../profile.config.ts) |
| 快速上手、生成、预览、验证和使用限制 | [开发说明](../DEVELOPMENT.md) |
| 项目可见性、统计口径、图标与提交前检查 | [开发专题](../development/AGENTS.md) |
| 页面与视觉约定、项目现状 | [产品文档](../product-specs/AGENTS.md) |
| 技术取舍、自动更新与文档体系的部署范围 | [设计决策](../design-docs/AGENTS.md) |
| 平台实测、复测条件 | [版本化调研](../references/research/AGENTS.md) |
| 具体故障及修复 | [排障索引](../troubleshooting/AGENTS.md) |
| AI 执行和经验记录 | [执行指南](guides/AGENTS.md) |
| 已被取代但仍有回溯价值的内容 | [归档](../archive/AGENTS.md) |

## 索引与引用

- 根目录 `AGENTS.md` 按任务路由，任务章节用引用块写触发条件。`CLAUDE.md` 只含 `@AGENTS.md`。
- 根目录 [llms.txt](../../llms.txt) 按任务指向专题、实现和验证入口。职责、路径或验证方式改变时同步更新。保持开发说明中已有的章节锚点，归档和外部链接仍可能引用它们。
- `docs/` 及其每个实际子目录都有 `AGENTS.md`。在 `## 目录索引` 下只列本级文件和直接子目录入口。正式文件用相对链接，通配或示例路径用反引号。
- 文件名用英文小写和连字符。产品规格及对应归档允许中文名，版本目录用 `YYYY-MM-DD-vN`。文件名和标题不加决策编号。
- 更新、移动或合并文档时同步修订入口、引用者和标题锚点。先检查独有的决定、恢复条件和未解决问题，必要时归档并注明适用版本。
- 删除文档前列出引用它的文件，取得用户确认后删除并修复引用。移除最后一篇内容时一并确认空索引的处理。

## 按需创建目录

没有实际内容时不预建空目录。第一次写入下列内容时，再建立所需层级的 `AGENTS.md`，并登记到父级索引。

- 执行计划放在 `docs/exec-plans/active/`，写清目标、约束、步骤、验收标准和当前状态。完成后移到 `docs/exec-plans/completed/`。
- 待审阅的生成资料放在 `docs/generated/`，处理方式见[项目记忆](guides/ai-memory.md#生成资料)。
- 独立的历史产品规格可放在 `docs/archive/product-specs/`。同一版的资料和配套素材可在归档中按版本放在一起。
- 需要单独的审查清单时再建 `docs/harness/sensors/reviews/`。

## 检查

在仓库根目录执行以下命令。先检查实际差异和新文件，再核对 `llms.txt` 和正文链接、变更过的标题锚点和命令是否仍适用。

```bash
bash docs/harness/sensors/scripts/audit.sh .
bash docs/harness/sensors/scripts/check-consistency.sh .
bash docs/harness/sensors/scripts/validate.sh .
```

三项检查分别覆盖入口与目录、索引与孤儿文档、已部署能力和版本基线。脚本的详细用法见[脚本索引](sensors/scripts/AGENTS.md)。脚本不可用时，手动核查入口、引用、索引和版本文件，说明未覆盖的项目。

## 升级大禹治库模板

遵循[部署范围](../design-docs/docs-only-harness.md)。使用 `docs/harness/sensors/scripts/diff-helper.sh merge-plan <现有文件> <新模板>` 逐个比对，保留项目裁剪，不直接覆盖仓库设置。
