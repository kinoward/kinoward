# Actions 推送生成结果被拒：GH006 Protected branch update failed

## TL;DR

每日 workflow 在 `git push` 这一步失败。原因是 `main` 开了"必须通过 PR 合并"的保护，`github-actions[bot]` 不能直接推送。处理方式是按用户的选择删掉了 `main` 的全部分支保护。

**日期**: 2026-11-28
**症状**: 第一次运行（run `46144782044`）在 Commit 步骤的 `git push` 报 `GH006: Protected branch update failed for refs/heads/main`，提示必须通过 PR 修改。仓库管理员可以绕过保护，机器人不行。
**根因**: 初始化项目时，按用户当时的要求给 `main` 加了保护：必须走 PR、审批人数 0、PR 讨论必须解决、禁止强制推送、禁止删除分支。
**修复**:
- 用户确认后执行 `gh api -X DELETE repos/kinoward/kinoward/branches/main/protection`。
- 再手动触发一次 workflow，运行成功（run `46146034201`）。
- 同时按用户要求关闭了仓库的"合并后自动删除分支"（`delete_branch_on_merge=false`）。

**预防**: 以后如果要恢复 `main` 的保护，生成结果就不能直接推 `main`，比如改推到单独的 output 分支，并让 README 引用该分支的图片。否则每日更新会再次失败。背景见 [ADR-0002](../../design-docs/ADR-0002-daily-actions-regeneration.md)。
