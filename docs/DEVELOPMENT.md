# 开发说明

这个仓库就是 GitHub 个人主页仓库（`kinoward/kinoward`）。根目录的 `README.md` 会显示在主页上，它和 `assets/profile/` 下的 SVG 都由生成器自动产出，不要手改。

## 工作方式

1. `src/data.ts` 从 GitHub GraphQL 读取账号、公开仓库、Stars、语言和近一年每日贡献数。配置 Vibe Usage 密钥后，生成器会为同一日期范围读取 Token 用量。
2. `src/sections/*.ts` 把数据填进 SVG 模板，每个区块生成深色、浅色两张图。动画全部写在 SVG 内部的 CSS 里。
3. `src/fonts.ts` 只把每张图用到的字形嵌进去（Barlow、Noto Sans SC、JetBrains Mono，均为 OFL 开源字体），SVG 当图片显示时不会去加载外部字体。
4. `src/build.ts` 写出 `assets/profile/*.svg` 和 `README.md`。README 用 `<picture>` 按访客的 GitHub 主题切换深浅两版，用 `<a>` 包住图片做链接。
5. GitHub Actions 会定时重新生成主页。推送触发条件和自动提交行为见[每日自动更新](design-docs/daily-actions-regeneration.md#决策)。

## 常用命令

本地在线构建使用环境变量 `GITHUB_TOKEN` 或 `GH_TOKEN`。如果本机已通过 GitHub CLI 登录，可以按下例获取。给构建进程设置 `VIBE_USAGE_API_KEY` 后会同时生成 Token 图。省略它时只展示 GitHub 数据。

```bash
npm ci                                        # 安装依赖（Node 24+，直接运行 .ts）
GITHUB_TOKEN="$(gh auth token)" npm run build # 拉取数据，自动读取已导出的 VIBE_USAGE_API_KEY
npm run build:offline                         # 复用上次在线构建的 .cache/data.json 和已缓存字体
GITHUB_TOKEN="$(gh auth token)" npm run preview  # 用 GitHub Markdown 接口生成深浅两个预览页
npm run shots                                 # 用 Chrome 给两个预览页截全页图
```

截图前先运行 `npm run preview`。两个预览页和各自引用的 SVG 都要可读，`npm run shots` 才能保存相应截图。

## 改内容

- 文案、项目中文说明、技术与兴趣标签、对讲消息、联系按钮都在 `profile.config.ts`。
- 首屏的“联系我”始终跳转到页脚联系区。`contact.links` 的每个 `{ label, href }` 在页脚生成一个渠道按钮，目前“发邮件”使用侧栏公开邮箱 `atomwangda@gmail.com`；数组为空时联系区保留文案和动画。
- 头部按 GitHub 的归档标记统计账号拥有的全部公开仓库，显示“未归档”和“归档”数量，并注明包含 fork；“未归档”不代表近期有活动。作品区自动列出其中未归档且非 fork 的仓库，按 Stars 降序、同星按仓库名字母顺序排列。`projects` 可覆盖仓库名旁的中文名称和说明。新仓库默认使用 GitHub 描述，点击整行进入仓库。
- 页尾“语言”合并自有非 fork 公开仓库中按代码量排名前五的语言与 `tech.languages`；“工具”和“兴趣”取自 `tech.tools`、`tech.interests`。重复的标签只显示一次。

## GitHub 贡献与 Token 日历

两张日历共用最近 365 个日期。GitHub 图直接读取官方 `contributionCalendar` 的逐日贡献数和活跃等级。总量包含符合条件的 commit、PR、Issue、评审、建仓，以及账号选择公开数量的受限贡献。GitHub 仅返回受限贡献的汇总值，其具体类型无法从公开数据推断。[GitHub 贡献类型与统计](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference)

年历模板在 `src/sections/telemetry.ts`。每张图把年度总量、图例和七行日期格画入同一个 SVG，深色、浅色各生成一版。README 为每张年历显示一个图片元素。预览时将两图同时滚入视口，核对相同日期是否上下对齐、方格横纵间距是否一致，以及扫光是否从左向右穿过格面。开启减弱动态后，应能读到静止的色阶和总量。

### Token 用量

`src/vibe-usage.ts` 按新加坡时间（`Asia/Singapore`）计算每天的用量，分段读取账号已同步的记录。窗口覆盖当天及之前 364 个自然日，当天统计截至本次生成时刻。工作设备上的 Vibe Usage 客户端负责同步，GitHub Actions 每日刷新主页。[Vibe Usage 同步说明](https://vibefriends.com/usage) · [官方客户端请求实现](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Services/APIClient.swift)

汇总沿用仪表盘的 `computedTotal`，包含输入、输出、推理、缓存读取与缓存写入。旧记录已把缓存写入计入输入，新记录单列两种时长的写入数。构建只保存每日日期和 Token 数。成功读取后，没有记录的日期记为零。请求失败时构建报错。[官方统计口径](https://github.com/vibe-cafe/vibe-usage-app/blob/main/VibeUsage/Models/UsageBucket.swift) · [两种记录格式的官方用例](https://github.com/vibe-cafe/vibe-usage-app/blob/main/Tests/VibeUsageTests/UsageBucketTests.swift)

Token 图底部注明数据来自 Vibe Usage，统计近 365 天已同步记录，包含缓存读写。无记录的日期按零显示，不代表当天未使用；图中不据此推断历史记录的覆盖范围。

## 角色素材

奇诺与赫尔墨斯的形象由 Codex（GPT 图像模型）参考《奇诺之旅》2017 版官方图重画，角色版权归原作方。[制作记录](../assets/kino/generated/prompts.md)收录了提示词和参考来源。

关键帧、8 张透明动画帧和[分帧总览](../assets/kino/generated/contact-sheet.png)随仓库保存。安装 Pillow 后，在仓库根目录运行以下命令，即可用这些帧重新生成主页使用的 `sprite-hero.png`、`sprite-mini.png` 和 `still.png`。

```bash
python3 scripts/make-sprites.py           # 需要 Pillow；读取 assets/kino/generated/frames/
```

骑行 GIF（深浅两版的完整版和预览版）也在 `assets/kino/generated/`，规格见制作记录。

## 已知限制

- SVG 当图片嵌入时，点击范围由 README 外层链接决定。加入 GitHub 至今的天数和图表数字均在构建时算好，每天随主页刷新。
- 仓库里的图片约有 5 分钟缓存，改动不会马上出现在主页上。
- 公开仓库 60 天没有活动时，GitHub 会停用定时任务。每天的机器人提交可以维持活动；如果 Actions 页面出现停用提示，手动重新启用即可。
- 只在 Chrome 上验证过；手机端未单独适配。
- SVG 图片模式的详细能力边界见 [调研](references/research/2026-11-28-v1/svg-as-image-limits.md)。
