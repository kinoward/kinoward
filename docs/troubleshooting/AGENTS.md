# docs/troubleshooting/AGENTS.md

排障知识库。每个子目录是一个类别，条目按下面的格式写，新增类别时在本索引加入口。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [svg-rendering/AGENTS.md](svg-rendering/AGENTS.md) - SVG 动画、定位、截图与 reduced-motion
- [github-api/AGENTS.md](github-api/AGENTS.md) - GitHub 接口返回数据与解析
- [ci-cd/AGENTS.md](ci-cd/AGENTS.md) - 每日自动更新 workflow
- [build-env/AGENTS.md](build-env/AGENTS.md) - Node 运行 TypeScript 等环境问题

## 条目格式

文件名用 kebab-case，标题后第一节必须是 `## TL;DR`，方便不读全文就判断是否相关：

```markdown
# <问题简短描述>

## TL;DR

一句话：症状 + 根因 + 修复

**日期**: YYYY-MM-DD
**症状**: <观察到的现象，具体错误信息>
**根因**: <根本原因>
**修复**: <解决方案，含可执行命令>
**预防**: <如何避免再次发生>
```
