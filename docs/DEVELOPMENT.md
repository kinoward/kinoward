# 开发说明

`kinoward/kinoward` 的 `README.md` 显示在 GitHub 个人主页。修改 `profile.config.ts`、`src/` 或图标后运行生成器。不要手改 `README.md` 和 `assets/profile/`。

## 工作方式

1. `src/data.ts` 读取 GitHub 的贡献日历、分类统计、关注者和公开仓库。配置 Vibe Usage 密钥后，同步读取 Token 数据。
2. `src/sections/` 输出原生项目列表和自包含图表。`src/fonts.ts` 将 Noto Sans SC 按图中实际字符裁剪，只保留横排标签用到的字距调整和标准连字，去掉字体微调指令。
3. `src/build.ts` 在临时目录中生成深浅主题和窄屏图片，再一起发布图片目录和 README。主题和尺寸通过 `<picture>` 选择，见[主页渲染方案](design-docs/svg-picture-profile.md)。
4. GitHub Actions 每天北京时间 08:00 运行。触发条件、所需密钥和提交行为见[每日自动更新](design-docs/daily-actions-regeneration.md)。

## 常用命令

使用 Node.js 24 或更新版本。下例假设已通过 GitHub CLI 登录。在当前环境中设置 `VIBE_USAGE_API_KEY` 可构建完整的双栏统计。省略密钥时本地只生成 GitHub 统计，发布前应确认 Token 卡存在。

```bash
npm ci
node --test scripts/profile.test.ts
GITHUB_TOKEN="$(gh auth token)" npm run build
npm run build:offline
GITHUB_TOKEN="$(gh auth token)" npm run preview
npm run shots -- 0
```

- 首次构建需要联网。离线构建复用 `.cache/data.json` 和 `.cache/fonts/`。旧版年历缓存需要先联网刷新。
- README 中的图片直连 `raw.githubusercontent.com` 的 `main` 分支，避免逐张跳转。其他分支或历史提交的 README 也会显示 `main` 上的图片。检查本地改动时使用下面的预览命令，它会把这些地址映射回本地生成文件。
- `npm run preview` 会把当前 README 发给 GitHub Markdown 接口，并将结果写到 `preview/light.html` 和 `preview/dark.html`。发送前确认内容可公开。
- `npm run shots -- 0` 用 Chrome 检查图片加载并保存两张全页截图。可通过 `CHROME_PATH` 指定 Chrome 路径。发布前也要检查手机宽度下的双栏统计、长项目名和图标换行。

## 项目清单

- 在 `profile.config.ts` 的 `groups` 中编辑分组、顺序、英文仓库名和中文简介。`src/sections/projects.ts` 生成各组列表及公开、私有项目数。
- 自动发现只查询账号拥有的公开仓库。非 fork 且未归档的仓库可点击。未分组的新仓库放在「其他项目」，沿用 GitHub 描述。已移除或转为私有的公开项目不再自动展示。
- 只有经本人同意公开名称和简介的私有项目才写入配置并标记 `private: true`。它们带 🔒，没有仓库链接。该标记只控制展示，**配置和 README 里的文字都对外公开**。项目改为公开后，手动移除标记才能生成链接。
- `privateSnapshot` 是带日期的匿名汇总，按需手动更新。自动构建无需访问私有仓库。

## 开发数据

GitHub 贡献和 Token 统计覆盖新加坡时间的当天及之前 364 天，截止到本次构建。周日为一周的起点，首尾周只统计日期范围内的记录。`src/year-window.ts` 负责日期和按周汇总，`src/sections/telemetry.ts` 生成图表和说明。

GitHub 总数来自贡献日历，活跃天数按贡献大于零的日期计算。提交、PR、Issue、评审、建仓和受限贡献使用 GitHub 的分类字段，分类和日历合计可能不同。Stars 汇总账号拥有的所有非 fork 公开仓库，包括已归档仓库。[GitHub 贡献类型与统计](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference)

### Token 用量

`src/vibe-usage.ts` 按新加坡时间分段查询 [Vibe Usage](https://vibefriends.com/usage)。总量采用仪表盘的 `computedTotal` 口径，包含输入、输出、推理和缓存读写。旧数据已把缓存写入计入输入，单列的写入量另加。没有同步记录的日期按零计算。请求失败时构建报错。

只缓存每日合计、总量和用量最高的三个模型标识及其合计。含路径等不适合作为公开标签的模型名不进入排名，其用量仍计入总量。占比以总用量为分母。详见[官方统计口径](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Services/APIClient.swift)和[桶字段定义](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Models/UsageBucket.swift)。

## 特别鸣谢

`profile.config.ts` 保存三句鸣谢，`src/icons.ts` 控制名称和顺序。素材来源及许可证见[图标说明](../assets/icons/NOTICE.txt)。

- 新图标放在 `assets/icons/<id>.svg`，使用 128 × 128 的正方形画布。保留圆角和留白，给渐变、蒙版等内部 ID 加上图标名前缀，避免合并后冲突。仅使用自包含、无脚本的 SVG。
- 三组 AI 图标嵌入各自的主题图。混排图标由 `src/sections/thanks.ts` 合成共用的 `assets/profile/tools.svg`。所有图标均使用矢量图形，不嵌入位图。可用 `node --test scripts/profile.test.ts` 校验图标源文件和图集引用。
- 预览时检查图标顺序、悬停标题和换行。浏览器的网络面板应只下载一份 `tools.svg`，不应单独请求源图标。

## 角色素材

旧版骑行角色、精灵图和制作记录保留在 [assets/kino](../assets/kino/generated/prompts.md)，新版页面不引用它们。需要复现旧素材时可在安装 Pillow 后运行 `python3 scripts/make-sprites.py`。

## 已知限制

- GitHub README 不执行自定义脚本。页面使用原生统计说明和图片标题，不支持本地原型的联动悬停、键盘选周和手动主题按钮。
- 仓库图片有缓存，推送后可能需要几分钟才能看到新图。[SVG 作为图片时的限制](references/research/2026-11-28-v1/svg-as-image-limits.md)
- 公开仓库连续 60 天没有活动时，GitHub 可能停用定时任务。截图脚本使用 Chrome，混排图标也在 macOS WebKit 中验证过。
