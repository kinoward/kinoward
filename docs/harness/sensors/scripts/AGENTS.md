# docs/harness/sensors/scripts/AGENTS.md

文档治理的维护脚本，均需手动运行，没有接入 hooks 或 CI。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [audit.sh](audit.sh) - 检查根入口引用与 `docs/` 所有子目录的 AGENTS.md：`audit.sh [--json] <project-root>`
- [check-consistency.sh](check-consistency.sh) - AGENTS 链接、索引、孤儿文件检查：`check-consistency.sh [--json] <project-root>`
- [validate.sh](validate.sh) - 维护后状态校验（用 `jq` 核对 JSON 版本字段）：`validate.sh [--json] <project-root>`
- [diff-helper.sh](diff-helper.sh) - 现有文件与新模板的差异：`diff-helper.sh merge-plan <existing> <incoming>`
- [dayu-format.mjs](dayu-format.mjs) - 固定格式内容生成器：`dayu-format.mjs commit-message ...`
