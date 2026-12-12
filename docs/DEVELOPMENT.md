# 开发说明

这个仓库维护 [Kino Ward 的 GitHub 主页](https://github.com/kinoward)。根目录的 `README.md` 和 `assets/profile/` 都是生成结果，修改下表中的源文件。

| 要改的内容 | 入口 |
| --- | --- |
| 自我介绍、项目分组、项目简介、私有项目汇总、鸣谢语 | [profile.config.ts](../profile.config.ts) |
| 图标顺序、名称、图形 | [src/icons.ts](../src/icons.ts) 和 [assets/icons/](../assets/icons/) |
| 页面结构、个人标识、图片引用 | [src/build.ts](../src/build.ts) |
| 项目列表、统计卡和鸣谢排版 | [src/sections/](../src/sections/) |
| 汇总快照和提交前的隐私检查 | [src/snapshot.ts](../src/snapshot.ts) 和 [scripts/check-privacy.mjs](../scripts/check-privacy.mjs) |
| 定时更新、触发路径和权限 | [工作流](../.github/workflows/profile.yml)及[更新规则](design-docs/daily-actions-regeneration.md) |

## 快速上手

在仓库根目录使用 Node.js 24 或更新版本及 npm。先检查随仓库提交的页面，无需 GitHub 凭据或 Vibe Usage 密钥。

```bash
npm ci --ignore-scripts
node --test scripts/*.test.ts
```

**只看现版可以跳过构建**。预览和在线构建都支持环境变量 `GITHUB_TOKEN` 或 `GH_TOKEN`。已设置其中之一时，直接用 `npm run preview`。下例适用于已登录 GitHub CLI 的环境。

```bash
GITHUB_TOKEN="$(gh auth token)" npm run preview
```

用浏览器打开 `preview/light.html` 和 `preview/dark.html`。预览会把当前 README 发送给 GitHub Markdown 接口，再把图片地址映射回本地。发送前先确认所有文字都可以公开。该命令只写预览文件，不会发布主页。

## 修改并生成

先按[设计方向](product-specs/design-direction.md)修改源文件，再选择构建方式。

| 场景 | 命令 | 数据与影响 |
| --- | --- | --- |
| 首次构建或刷新数据 | `GITHUB_TOKEN="$(gh auth token)" npm run build` | 联网读取 GitHub。已设置 `VIBE_USAGE_API_KEY` 时同时生成 Token 统计 |
| 使用上次的快照调布局 | `npm run build:offline` | 复用 `.cache/data.json`，不重新取数。只有字体也已缓存时才可完全断网 |
| 只准备字体 | `npm run fonts` | 下载缺失的两款 Noto Sans SC 字体到 `.cache/fonts/` |

在线和离线构建都会替换工作区里的 README 和整个 `assets/profile/`。**本地没有 Vibe Usage 密钥时，在线构建只生成 GitHub 统计**，还会更新数据缓存。要保留现有双栏数据，请先核对缓存或准备好密钥。密钥只放在环境变量和 Actions Secret 中。

本地构建将 `.cache/` 设为 `0700`，数据快照设为 `0600`。预览目录和新生成的预览文件采用相同权限。快照包含每日统计，预览可能含有未发布的文案。两者都由 [.gitignore](../.gitignore) 排除，分享时只选已检查的公开文件。

### 验证改动

```bash
node --test scripts/*.test.ts
git status --short
git diff --stat
git diff --check
```

改过显示内容时，重新运行[预览命令](#快速上手)，检查深浅主题和手机宽度。可用 `npm run shots -- 0` 检查图片能否加载并生成两张全页截图。截图脚本默认使用 macOS 的 Google Chrome，其他安装位置可通过 `CHROME_PATH` 指定。

发布前核对项目链接、私有项目锁标记、两张统计卡和图标顺序。线上 README 的图片直连 `main` 分支，其他分支上的 README 也会引用 `main` 的图片。分支改动请看本地预览。只改维护文档时，执行[文档检查](harness/maintenance.md#检查)即可。

## 提交前的隐私检查

暂存改动后运行 `npm run check:privacy`。检查读取整个 Git 暂存区，覆盖被强制加入的本地缓存、环境文件、常见凭据、带认证信息的 URL、用户目录路径、原始用量字段及非预期的主页输出文件。命中时只报告文件名和原因。清理后重新暂存并复查。

支持[具名钩子](https://git-scm.com/docs/git-hook)的 Git 可以在新克隆中单独启用自动检查。下列命令仅修改当前仓库，保留已有的钩子目录。

```bash
git config --local hook.profile-privacy.command 'node scripts/check-privacy.mjs'
git config --local hook.profile-privacy.event pre-commit
git hook list --show-scope pre-commit
```

[只读工作流](../.github/workflows/privacy.yml)在推送和 PR 后检查该版本并执行[隐私测试](../scripts/privacy.test.ts)。它无法阻止已推送的内容进入历史。若密钥已经公开，先撤销或轮换，再处理文件和日志。规则不能判断一段项目简介是否获准公开，仍需人工确认下方清单。

## 项目清单

`groups` 决定分组、顺序和中文简介。[列表生成器](../src/sections/projects.ts)按仓库名匹配，忽略大小写。下例是一个分组的 `projects` 数组。

```ts
[
  { repo: 'public-example', desc: '整理照片元数据' },
  { repo: 'private-example', desc: '生成内部报表', private: true },
]
```

- 公开项目来自本人拥有、非 fork、未归档的公开仓库。未配置的新仓库进入「其他项目」，使用 GitHub 描述。公开仓库消失或转为私有后，对应的普通配置项不再展示。
- **`private: true` 会公开名称和简介**，显示 🔒 且不加链接。只录入本人明确同意公开的内容。配置文件本身也公开，停止展示时一并清理配置。仓库转为公开后需手动移除该标记才能生成链接。
- 私有项目清单和 `privateSnapshot` 由本人维护。调整清单时核对汇总日期、数量、主要语言和活跃情况。每日任务无需查询私有仓库。

## 开发数据

[日期窗口](../src/year-window.ts)按新加坡日期取当天及之前 364 天，周日开始一周，首尾周只计算范围内的日期。[统计卡](../src/sections/telemetry.ts)将两组数据按同一日期序列汇总。

- [GitHub 数据](../src/data.ts)按窗口首尾的日期标签查询 GraphQL。总数取贡献日历的逐日合计，活跃天数统计贡献大于零的日期。提交、PR、Issue、评审、建仓和受限贡献直接用 GitHub 的分类字段。两种合计可能不同，保留各自原值。详见 [GitHub 贡献统计说明](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference)。
- Stars 汇总本人拥有的非 fork 公开仓库，包含已归档仓库。项目标题旁的计数只统计实际列出的条目。

### Token 用量

[用量读取器](../src/vibe-usage.ts)以 30 天为一段查询 Vibe Usage，最后一段截至本次取数时刻。合计包含输入、输出、推理、缓存读取及单独记录的 5 分钟和 1 小时缓存写入。旧记录已将写入计入输入。无同步记录的日期按零计算，接口失败会中止构建。

用量缓存只保留每日值、总量和排名前三的有效模型标识及其合计。标识限 1 至 80 个字符，以英文字母或数字开头，其余可含英文字母、数字、点、下划线和连字符。不符合条件的用量仍计入占比分母。发布前也要检查自定义模型名是否可公开。字段定义见 [Vibe Usage 的 UsageBucket](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Models/UsageBucket.swift)。

## 特别鸣谢

1. 把自包含的矢量图放在 `assets/icons/<id>.svg`，画布为 128 × 128。保留圆角和留白。避免脚本、外部资源、嵌入位图和重复 ID，渐变或蒙版 ID 加上图标名前缀。记录[来源和许可证](../assets/icons/NOTICE.txt)。
2. 在 [src/icons.ts](../src/icons.ts) 更新顺序和名称。三组 AI 图标渲染到主题图片，其他图标由 [thanks.ts](../src/sections/thanks.ts) 合成 `tools.svg`。每枚图标各有名称和视图，NVIDIA 保持首位。
3. 构建后运行测试，检查图标悬停提示、换行和透明背景。网络面板应只下载一次混排图集。出现灰底或旧图时见[图片排障](troubleshooting/svg-rendering/readme-images.md)。

## 已知限制

- GitHub 使用原生 Markdown 和静态 SVG。主题随 GitHub 切换，统计口径可展开。原型中的联动悬停、键盘选周和手动主题按钮仅存在于本地原型。
- 本地预览能验证 GitHub 清洗后的标记与本地文件，但不能完全复现线上样式、代理和缓存。发布后复核真实主页，详见[渲染决策](design-docs/svg-picture-profile.md)。
- 定时任务可能延迟。长时间没有仓库活动时，请在 Actions 中确认工作流仍启用。
