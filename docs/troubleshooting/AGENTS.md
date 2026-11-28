# docs/troubleshooting/AGENTS.md

本目录是排障知识库的分类索引。每个子目录对应一个排障类别，子目录内的 AGENTS.md 列出该类别的具体排障条目。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [svg-rendering/AGENTS.md](svg-rendering/AGENTS.md) - SVG 动画与渲染
- [github-api/AGENTS.md](github-api/AGENTS.md) - GitHub API 数据解析
- [ci-cd/AGENTS.md](ci-cd/AGENTS.md) - GitHub Actions 自动更新
- [build-env/AGENTS.md](build-env/AGENTS.md) - 运行环境与构建
- `<category>/` - 项目新增的排障分类
- `<category>/AGENTS.md` - 分类索引
- `<category>/<issue>.md` - 单个排障条目

目录索引变化时，必须同步更新本区块；含目录、文件或能力部署清单变化。

## 分类

- `svg-rendering/`：SVG 动画、定位、截图与 reduced-motion 问题
- `github-api/`：GitHub 接口返回数据与解析问题
- `ci-cd/`：每日自动更新 workflow 的问题
- `build-env/`：Node 运行 TypeScript 等环境问题

## 条目格式

每个排障条目遵循以下严格格式。`TL;DR` 必须作为首个小节出现，让 AI 和人类无需读完整文件即可判断是否相关：

```markdown
# <问题简短描述>

## TL;DR

一句话 — 症状 + 根因 + 修复

**日期**: YYYY-MM-DD
**症状**: <观察到的现象，具体的错误信息>
**根因**: <问题的根本原因>
**修复**: <解决方案，含可执行命令>
**预防**: <如何避免再次发生，含可选配置变更>
```

## 新增条目

1. 在对应分类子目录下创建 kebab-case 命名的 `.md` 文件
2. 确保文件在标题后以 `## TL;DR` 开头
3. 更新该子目录的 `AGENTS.md`，添加条目索引
4. 同步更新本文件的分类列表（如新增了子目录）
