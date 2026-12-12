# 文档检查脚本

在仓库根目录用 Bash 手动运行，未接入钩子或 CI。版本检查需要 `jq`。常用命令见[维护规范](../../maintenance.md#检查)。

## 目录索引

- [AGENTS.md](AGENTS.md) - 当前索引
- [audit.sh](audit.sh) - 检查根入口、文档目录索引和维护脚本
- [check-consistency.sh](check-consistency.sh) - 检查索引链接、声明计数、孤儿文档和脚本引用
- [validate.sh](validate.sh) - 校验已部署能力和版本基线，区分通过与跳过
- [diff-helper.sh](diff-helper.sh) - 比较现有文件和新模板，使用 `merge-plan <existing> <incoming>`
- [dayu-format.mjs](dayu-format.mjs) - 用 Node.js 生成固定格式的提交信息，参数见[根目录约定](../../../../AGENTS.md#提交代码)
