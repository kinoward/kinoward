# 开发说明

这个仓库维护 [Kino Ward 的 GitHub 主页](https://github.com/kinoward)。根目录的 `README.md` 和 `assets/profile/` 都是生成结果，不要直接编辑。

修改内容或视觉前先看[设计方向](product-specs/design-direction.md)。改页面结构、个人标识或图片引用时，从 [src/build.ts](../src/build.ts) 的 `renderProfile` 进入。改自我介绍和鸣谢语时，编辑 [profile.config.ts](../profile.config.ts)。

[项目清单](development/projects.md) · [开发数据](development/statistics.md) · [特别鸣谢](development/icons.md) · [隐私检查](development/privacy.md)

## 快速上手

只看效果可以直接打开 [GitHub 主页](https://github.com/kinoward)。本地维护需要 Git、Node.js 24 或更新版本及 npm。以下命令在仓库根目录执行。

要**验证随仓库提交的主页**，先安装依赖，再运行测试。以下命令无需 GitHub 或 Vibe Usage 凭据，不会重写 README 或 SVG，也不会安装 Git 钩子。

```bash
npm ci --ignore-scripts
node --test scripts/*.test.ts
```

**预览当前 README** 可以跳过构建。预览和在线构建都支持环境变量 `GITHUB_TOKEN` 或 `GH_TOKEN`。已设置其中之一时，直接用 `npm run preview`。下例适用于已登录 GitHub CLI 的环境。

```bash
GITHUB_TOKEN="$(gh auth token)" npm run preview
```

用浏览器打开 `preview/light.html` 和 `preview/dark.html`。预览会把当前 README 发送给 GitHub Markdown 接口，再把图片地址映射回本地。发送前先确认所有文字都可以公开。该命令只写预览文件，不会发布主页。

## 修改并生成

在下方选择构建方式。发布流程和权限见[每日自动更新](design-docs/daily-actions-regeneration.md)。

| 场景 | 命令 | 数据与影响 |
| --- | --- | --- |
| 首次构建或刷新数据 | `GITHUB_TOKEN="$(gh auth token)" npm run build` | 联网读取 GitHub。已设置 `VIBE_USAGE_API_KEY` 时同时生成 Token 统计 |
| 使用上次的快照调布局 | `npm run build:offline` | 复用 `.cache/data.json`，不重新取数。只有字体也已缓存时才可完全断网 |
| 只准备字体 | `npm run fonts` | 下载缺失的两款 Noto Sans SC 字体到 `.cache/fonts/` |

在线和离线构建都会替换工作区里的 README 和整个 `assets/profile/`。**本地没有 Vibe Usage 密钥时，在线构建只生成 GitHub 统计**，还会更新数据缓存。要保留现有双栏数据，请先核对缓存或准备好密钥。密钥只放在环境变量和 Actions Secret 中。

本地构建将 `.cache/` 设为 `0700`，数据快照设为 `0600`。预览目录和新生成的预览文件采用相同权限。快照包含每日统计，预览可能含有未发布的文案。两者都由 [.gitignore](../.gitignore) 排除，分享时只选已检查的公开文件。

成功时终端显示 `README.md written`、项目计数和数据时间。生成器先在临时目录渲染，再替换图片目录和 README。在线取数成功后即使渲染失败，快照也可能已更新。遇到 `Another build is publishing` 时，先确认是否有并发构建，检查报错指明的锁目录和临时目录，保留可能用于恢复的 `previous-profile`。

### 验证改动

```bash
node --test scripts/*.test.ts
git status --short
git diff --stat
git diff --check
```

改过显示内容时，重新运行[预览命令](#快速上手)，检查深浅主题和手机宽度。用 `npm run shots -- 0` 检查图片加载并生成深浅主题全页截图。截图宽度固定为 900 像素，另用浏览器将视口缩至 680 像素或更窄，检查移动版图片。截图脚本默认使用 macOS 的 Google Chrome，其他安装位置可通过 `CHROME_PATH` 指定。

发布前核对公开项目的数量与链接、两张统计卡和图标顺序。线上 README 的图片直连 `main` 分支，其他分支上的 README 也会引用 `main` 的图片。分支改动请看本地预览。只改维护文档时，执行[文档检查](harness/maintenance.md#检查)即可。

## 项目清单

[配置分组与可见性](development/projects.md)说明如何筛选公开仓库、维护简介和核对项目数量。配置本身也会公开。

## 开发数据

[统计口径与取数流程](development/statistics.md)说明日期窗口、贡献分类和 Stars 范围。

### Token 用量

[用量统计](development/statistics.md#token-用量)说明缓存读写、缺失日期和模型排名。

## 特别鸣谢

[添加或替换图标](development/icons.md)涵盖素材许可、排序和图集验证。

## 提交前的隐私检查

运行 `npm run check:privacy` [检查暂存区](development/privacy.md)，无需安装依赖。

### 确认本地钩子

新克隆先[查看钩子来源与配置](development/privacy.md#确认本地钩子)，区分全局配置和当前克隆。

## 已知限制

- GitHub 使用原生 Markdown 和静态 SVG。主题随 GitHub 切换，统计口径可展开。原型中的联动悬停、键盘选周和手动主题按钮仅存在于本地原型。
- 本地预览能验证 GitHub 清洗后的标记与本地文件，但不能完全复现线上样式、代理和缓存。发布后复核真实主页，详见[渲染决策](design-docs/svg-picture-profile.md)。
- 定时任务可能延迟。长时间没有仓库活动时，请在 Actions 中确认工作流仍启用。
