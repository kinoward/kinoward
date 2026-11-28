# 只部署大禹治库的文档体系

## 状态

已接受（2026-11-28）

## 背景

用户要求按 Harness Engineering 补齐 `AGENTS.md` 和文档体系，但不要 Issue 流程和仓库约束。

大禹治库（dayu-harness）的 `scaffold.sh` 会把所有 `default=true` 的能力放进部署集，`--enable` 和 `--only` 只能往里加，没有排除开关。必选集里有两项属于仓库约束：

- `git.commit-format`：装 `@commitlint/cli` 和 `@commitlint/config-conventional`，写入 `commitlint.config.cjs`，执行 `git config core.hooksPath .husky`，并加上 `.husky/commit-msg` 钩子，不符合 Conventional Commits 的提交会被拒。
- `project.gitignore`：按项目内容识别出 Node 和 Python 模板，向 `.gitignore` 合并 48 条规则，其中包括 `.claude/` 和 `skills-lock.json`。

## 决策

- 按 `scaffold.sh --dry-run` 给出的清单，原样复制 `core`、`ai.execution`、`ai.memory`、`knowledge.*`、`project.context` 的模板。这些模板没有 `__DAYU_*` 占位符，复制结果和脚本渲染结果一致。不运行 `scaffold.sh --apply`。
- 入口文档按实际启用的能力裁剪：根 `AGENTS.md`、各级 `AGENTS.md`、`maintenance.md`、`ai-execution.md`、`ai-memory.md` 都删掉了未部署能力（commitlint、PR、Issue、发布、初始化问答）的内容（2026-11-28 第二次裁剪）。
- 版本基线：
  - 用 `ensure-environment.sh --apply` 补上 `VERSION` 和 `CHANGELOG.md`。
  - 手动给 `package.json` 和 `package-lock.json` 根部加上 `version: 0.1.0`。文档能力不需要 Node 工具链，所以脚本不会写这一项。
  - 这样 `validate.sh` 的版本一致性检查才能通过。

## 影响

- 提交信息靠约定使用 Conventional Commits，没有机械校验。
- 检查脚本需要手动运行，没有接入 hooks 或 CI。
- 因为没有运行 `scaffold.sh --apply`，也就没有它的 capability-smoke 结果。
- **以后不要直接重跑 `scaffold.sh --apply`。** 它会装上 commitlint 和 husky，并改写 `.gitignore`。
- harness 文档已和上游模板不同，升级时不能整份覆盖：用 `docs/harness/sensors/scripts/diff-helper.sh merge-plan <现有文件> <新模板>` 逐个对比，只合并与已部署能力有关的改动。
- 版本基线涉及 `package.json`、`package-lock.json`、`VERSION` 和 `CHANGELOG.md`。锁文件的顶层 `version` 和 `packages[""].version` 都要与基线一致。

## 考虑的替代方案

- **完整部署后再删掉不要的部分**：会改本地 git 配置（`core.hooksPath`）、安装 npm 依赖、改写 `.gitignore`，回滚麻烦。
- **修改大禹治库的 manifest，把这两项改为非必选**：改的是工具本身，升级后会失效。
