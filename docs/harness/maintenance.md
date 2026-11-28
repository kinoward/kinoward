# 文档维护规范

> 触发时机：新增、修改、删除文档或约束时读取。本文件已按本项目实际部署的能力裁剪（见 [文档体系部署范围](../design-docs/docs-only-harness.md)），不依赖大禹治库 Skill 也能独立维护。

## AGENTS.md 层级

```
CLAUDE.md              → 只含 @AGENTS.md，不写内容
AGENTS.md              → 项目总入口，按任务类型路由到 docs/
docs/AGENTS.md         → docs 级索引：子目录入口 + 独立文档
docs/子目录/AGENTS.md   → 子目录索引：一句职责说明 + 文件列表
```

原则：

- **每层只描述本级**：只列本目录的文件和直接子目录入口，不跨级展开。
- **子目录必有 AGENTS.md**：`docs/` 下每个子目录都要有入口，`audit.sh` 会检查。
- **纯索引不展开**：AGENTS.md 只放职责说明、触发条件和链接，具体内容写进独立文档；不要在索引下方再把文件列表复述一遍。
- **目录索引同步**：目录、文件或部署能力变化时，同步更新受影响的 `## 目录索引` 区块。
- 通配和占位路径（如 `*.md`、`YYYY-MM-DD-vN/`）用反引号，不写成链接。
- 根 AGENTS.md 的任务章节用 blockquote 写触发条件，例如 `> 触发：每次 git commit 前`。

## 内容分类

| 类型 | 写什么 | 目录 |
|------|--------|------|
| 治理约束 | AI 应该怎么做 | `harness/`、各级 `AGENTS.md` |
| 项目知识 | 为什么这样做、遇到问题怎么处理 | `design-docs/`、`troubleshooting/`、`references/research/` |
| 项目内容 | 项目是什么、要做成什么样 | `product-specs/` |
| 执行与生成资料 | 执行计划、临时报告、草稿 | `exec-plans/`、`generated/` |
| 归档 | 不再作为当前依据的历史资料 | `archive/` |

长期记忆边界和经验沉淀规则见 [ai-memory.md](guides/ai-memory.md)。

## 单一事实源

同一件事只在一处写完整，其他地方用一句话加链接引用：

| 内容 | 写在 |
|------|------|
| 生成器用法、命令、已知限制、角色素材来源 | `docs/DEVELOPMENT.md` |
| 视觉与文案方向、暂不做的事 | `docs/product-specs/design-direction.md` |
| 当前阶段和下一步 | `docs/product-specs/project-status.md` |
| 某个决策的理由和代价 | `docs/design-docs/` 下对应的决策文档 |
| 平台规则、实测数据 | `docs/references/research/` |
| 具体故障的现象和修复 | `docs/troubleshooting/` |

## 新增、修改、删除文档

1. 确定归属目录（见上表），文件名用英文小写加连字符；`product-specs/` 和 `archive/product-specs/` 可用中文名；版本化目录用 `YYYY-MM-DD-vN`。文件名和标题都不加 `ADR-0001` 这类编号前缀，直接用描述内容的名字。
2. 新增或修改内容前，先确认没有其他文档已经写过同一件事；有就改那一处，或改成链接引用。
3. 更新所在目录的 `AGENTS.md`；新建子目录时同时创建它的 `AGENTS.md`，并在父级索引加入口。
4. 删除文档前，先列出引用它的文件，经用户确认后删除并修掉所有链接。
5. 运行下面的检查。

## 检查

- `docs/harness/sensors/scripts/audit.sh`：AGENTS 链路、子目录入口、断链。
- `docs/harness/sensors/scripts/check-consistency.sh`：索引与实际文件一致、孤儿文件。
- `docs/harness/sensors/scripts/validate.sh`：版本文件一致性等部署后状态。

脚本不可用时手动检查：`CLAUDE.md` 内容为 `@AGENTS.md`；各级 AGENTS.md 的链接都指向存在的文件；没有未被索引的文档。

## 升级大禹治库模板

本项目没有运行 `scaffold.sh --apply`，不要直接重跑（它会安装 commitlint、husky 并改写 `.gitignore`）。harness 文档已裁剪，升级时用 `docs/harness/sensors/scripts/diff-helper.sh merge-plan <现有文件> <新模板>` 逐个对比，只合并与已部署能力有关的改动。
