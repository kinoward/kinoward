# 公开动态接口的数据缺口：PushEvent 没有提交信息，合并的 PR 显示成"更新"

## TL;DR

任务日志内容错乱。原因是 `/users/{login}/events/public` 返回的 payload 和凭印象假设的字段不一样。修复方法是按真实 payload 解析，并在本地排序。

**日期**: 2026-11-28
**症状**:
- 日志行里没有提交信息。
- 出现 `Merge ...` 行。
- 合并的 PR 显示成"更新"。
- 发布事件没出现。
- 顺序是乱的。

**根因**:
- PushEvent 的 payload 里没有 commits 数组，只有 `head` 等字段，要另外请求 `/repos/{repo}/commits/{head}` 才能拿到提交信息。
- 合并 PR 时 `payload.action` 是 `"merged"`，而 `payload.pull_request.merged` 是 `null`。
- ReleaseEvent 的 `action` 不一定是 `published`。
- 返回结果不保证按时间排序。

**修复**: 见 `src/data.ts` 的 `fetchLog`。
- 先按 `created_at` 排序。
- Push 取 head 提交信息的第一行，并跳过 `Merge ` 开头的提交。
- 用 `action === 'merged'` 判断 PR 已合并。
- 本人仓库的任何 ReleaseEvent 都收录。
- 最后按时间升序输出。

**预防**: 改日志解析之前，先用 `gh api '/users/kinoward/events/public?per_page=100'` 看一眼真实 payload，不要只按文档里的字段写。
