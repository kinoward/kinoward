# 提交前的隐私检查

暂存改动后运行 `npm run check:privacy`。[检查脚本](../../scripts/check-privacy.mjs)读取整个 Git 暂存区，检查被强制加入的缓存和环境文件、常见凭据、带认证信息的 URL、用户目录路径、原始用量字段和非预期的主页输出文件。命中时只报告文件名和原因。**只修改工作区不会更新检查结果**，修正后要重新暂存并复查。

[只读工作流](../../.github/workflows/privacy.yml)在推送或 PR 触发后检查检出的版本并执行[隐私测试](../../scripts/privacy.test.ts)。它无法阻止已推送的内容进入历史。若密钥已经公开，先撤销或轮换，再处理文件和日志。项目简介能否公开仍需[人工确认](projects.md)。

修改检查规则时，用 `node --test scripts/privacy.test.ts` 验证暂存区读取、拒绝本地敏感文件和错误输出脱敏。该测试使用临时仓库，不会检查当前工作区里尚未暂存的修改。

## 确认本地钩子

[普通克隆不会复制客户端钩子](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks)。Git 2.54 起支持[具名钩子](https://git-scm.com/docs/git-hook/2.54.0)，可用以下命令查看 `profile-privacy` 的来源和实际命令。

```bash
git hook list --show-scope pre-commit
git config --get hook.profile-privacy.command
```

| 检查结果 | 如何处理 |
| --- | --- |
| `global` | 用户级配置已生效，无需再次安装。 |
| `local` | 当前克隆已有配置，仓库级的同名命令优先。 |
| 未列出 `profile-privacy` | 继续手动检查，或在确认信任仓库脚本后按下方步骤启用。 |

**克隆后自动启用**依赖机器上预先设置的 [Git 条件配置](https://git-scm.com/docs/git-config#_conditional_includes)。只要有一个远端地址匹配，规则就会生效。已验证的配置匹配 `kinoward/kinoward` 的 `https://github.com/`、`git@github.com:` 和 `ssh://git@github.com/` 三种地址形式，均可带或不带 `.git`。换机器或使用 SSH 别名时需重新核对。

若钩子运行用户目录里的已审核副本，`git pull` 不会更新它。修改[检查脚本](../../scripts/check-privacy.mjs)后，先审阅差异，再同步副本。`npm run check:privacy` 始终使用工作区脚本。

要**只为当前克隆启用**检查，可执行以下命令。配置后，Git 会在提交前运行工作区脚本，原有钩子目录保持不变。

```bash
git config --local hook.profile-privacy.command 'node scripts/check-privacy.mjs'
git config --local hook.profile-privacy.event pre-commit
git hook list --show-scope pre-commit
```
