# 开发说明

这个仓库就是 GitHub 个人主页仓库（`kinoward/kinoward`）。根目录的 `README.md` 会显示在主页上，它和 `assets/profile/` 下的 SVG 都由生成器自动产出，不要手改。

## 工作方式

1. `src/data.ts` 用 GitHub GraphQL 和公开动态接口拉取数据：Stars、关注者、仓库、近一年贡献日历（含主页公开显示的私有贡献数）、语言占比、最近动态。
2. `src/sections/*.ts` 把数据填进 SVG 模板，每个区块生成深色、浅色两张图。动画全部写在 SVG 内部的 CSS 里。
3. `src/fonts.ts` 只把每张图用到的字形嵌进去（Barlow、Noto Sans SC、JetBrains Mono，均为 OFL 开源字体），SVG 当图片显示时不会去加载外部字体。
4. `src/build.ts` 写出 `assets/profile/*.svg` 和 `README.md`。README 用 `<picture>` 按访客的 GitHub 主题切换深浅两版，用 `<a>` 包住图片做链接。
5. `.github/workflows/profile.yml` 每天北京时间 08:00 运行一次，内容有变化才提交。改动配置或模板并推送到 `main` 时也会自动运行。

## 常用命令

```bash
npm ci                                    # 安装依赖（Node 24+，直接运行 .ts，不需要编译）
GITHUB_TOKEN=$(gh auth token) npm run build   # 拉取真实数据并生成
npm run build:offline                     # 复用上次拉取的 .cache/data.json，只重新渲染
GITHUB_TOKEN=$(gh auth token) npm run preview # 经 GitHub Markdown 接口渲染 README，生成 preview/dark.html、light.html
npm run shots                             # 用 Chrome 给两个预览页截全页图（只测 Chrome）
```

## 改内容

- 文案、项目清单、中文说明、技术栈、对讲消息、联系按钮：编辑 `profile.config.ts`。
- `contact.links` 为空时不显示联系按钮；填入 `{ label, href }` 后会在联系区下方生成可点击的按钮。
- 项目按 Stars 排序；近 `activeWithinDays` 天内有推送的显示“运行中”，否则显示“已入轨”。

## 角色素材

奇诺与赫尔墨斯的形象由 Codex（GPT 图像模型）参考《奇诺之旅》2017 版官方图重画，角色版权归原作方。[制作记录](../assets/kino/generated/prompts.md)收录了提示词和参考来源。

关键帧、8 张透明动画帧和[分帧总览](../assets/kino/generated/contact-sheet.png)随仓库保存。安装 Pillow 后，在仓库根目录运行以下命令，即可用这些帧重新生成主页使用的 `sprite-hero.png`、`sprite-mini.png` 和 `still.png`。

```bash
python3 scripts/make-sprites.py           # 需要 Pillow；读取 assets/kino/generated/frames/
```

骑行 GIF 每轮 2.4 秒，完整版为 896 × 352 像素，480 × 189 像素的预览版各小于 300 KB。

| 场景 | 完整版 | 预览版 |
| --- | --- | --- |
| 深色 | [kino-dark.gif](../assets/kino/generated/kino-dark.gif) | [preview-dark.gif](../assets/kino/generated/preview-dark.gif) |
| 浅色 | [kino-light.gif](../assets/kino/generated/kino-light.gif) | [preview-light.gif](../assets/kino/generated/preview-light.gif) |

## 已知限制

- 图片里的内容不能点击，也不知道当前时间，所以没有实时时钟；“T+ 天数”和数据每天更新一次。
- 仓库里的图片有约 5 分钟缓存。
- 公开仓库 60 天没有活动时，GitHub 会停用定时任务。生成器每天都会提交一次（天数在变），目前视为足够；若在 Actions 页面看到停用提示，手动重新启用即可。
- 目前只在 Chrome 上验证过；手机端暂未单独适配。
