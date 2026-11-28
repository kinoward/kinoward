# 奇诺与赫尔墨斯骑行循环

## 参考图

采用 2017 版《キノの旅 -the Beautiful World- the Animated Series》。参考图片下载在仓库外。关键帧使用下列前四组中的四张图片，顺序与提示词一致。

| 图 | 在制作中的用途 | 发布页及静态原图 |
| --- | --- | --- |
| 奇诺人物设定 | 黑绿色短发、深绿内搭、黄褐色长外套和轮廓 | [官方人物页](https://www.kinonotabi-anime.com/character/kino/) · [PNG](https://www.kinonotabi-anime.com/assets/images/common/character/kino/img_kino.png) |
| 赫尔墨斯设定 | 车头、大灯、风挡、油箱和行李的配色 | [官方角色页](https://www.kinonotabi-anime.com/character/hermes/) · [PNG](https://www.kinonotabi-anime.com/assets/images/common/character/hermes/img_hermes.png) |
| 赫尔墨斯侧视图 | 参考轮距、前叉、排气和三层行李，将朝左的车改画为朝右 | [官方原作者访谈](https://www.kinonotabi-anime.com/news/20171005/post-01/) · [JPG](https://www.kinonotabi-anime.com/assets/images/common/news/20171005/post-01/img_hermes.jpg) |
| 宣传剧照拼图 | 右上格是戴旅行帽与护目镜的奇诺，左下格是远景骑行姿态 | [官方宣传页](https://www.kinonotabi-anime.com/news/20170811/post-02/) · [PNG](https://www.kinonotabi-anime.com/assets/images/common/news/20170811/post-02/img_eye-catching.png) |
| 官网主视觉 | 完成关键帧后另作色彩和服装比对，未作为模型输入 | [官网](https://www.kinonotabi-anime.com/) · [图层 1](https://www.kinonotabi-anime.com/assets/images/common/index/img_keyvisual_01.png) · [图层 2](https://www.kinonotabi-anime.com/assets/images/common/index/img_keyvisual_02.png) · [图层 3](https://www.kinonotabi-anime.com/assets/images/common/index/img_keyvisual_03.png) · [图层 4](https://www.kinonotabi-anime.com/assets/images/common/index/img_keyvisual_04.png) · [图层 5](https://www.kinonotabi-anime.com/assets/images/common/index/img_keyvisual_05.png) |

## 图像模型提示词原文

两次均调用内置 GPT 图像生成工具 `image_gen.imagegen`，参数 `transparent_background=true`。第二次输入第一张生成结果。

### 1. 透明关键帧

```text
Draw a new animation key cel, landscape 3:2, of Kino riding Hermes from the 2017 anime Kino's Journey –the Beautiful World– the Animated Series. Transparent background, isolated full subject, no floor or ground shadow. Both motorcycle wheels and the complete rider and luggage must fit comfortably inside the canvas. Exact flat side elevation facing right, both axles on the same horizontal level, profile of the face looking ahead, hands on grips and boots on pegs, traveling naturally. Use attached official 2017 anime model sheets and publicity still for the visual identity: first shows Kino's short deep green-black hair, narrow build, olive-green underneath and honey ochre long travel coat; second shows the front fork, headlight, windscreen, colors and load of Hermes; third shows the correct pure side motorcycle drawn facing left, use its structure facing right; fourth shows the tall two-tone fur traveler cap and goggles in riding position. Show Kino in that distinctive tan-topped, dark-fronted earflap cap with her goggles, with the ochre coat open enough to show muted forest green, a modest dark scarf barely trailing and a short free rear edge of coat lifting slightly into the wind. Hermes has thin spoked wheels, dark green-black rounded fenders, the long lilac-silver fuel tank with a black knee pad, small clear windscreen, round lamp, exposed V twin engine and metal exhaust, sprung single black saddle. Rear luggage: one dark green rectangular pannier, one worn brown rectangular travel case, rolled khaki bedroll strapped on top. Clearly show the load silhouette behind the rider, below her shoulders. Fine distinctive TV anime ink lines and mostly flat cel colors, controlled shadows, clean edges and transparent gaps between the spokes. No inscription, logo, border, landscape, cast shadow, speed streak, exhaust cloud or background color. Keep the shapes readable at profile-banner size.
```

### 2. 八格围巾循环

```text
Create one production animation asset, a cleanly spaced 4-column by 2-row sprite sheet for an eight-frame repeating wind cycle. Use the attached transparent profile keyframe of Kino riding Hermes from the 2017 Kino's Journey anime as the design reference. Draw ONLY the small, loose, warm-charcoal neck scarf streaming left behind Kino's neck in that keyframe, isolated in eight separate key poses. Exclude the person, collar, knot loops around the neck, motorcycle and every other object. Eight scarves total, one per grid cell, in reading order. Each cel shows the exact same very short, broad split-ended scarf, with its small tapered tied attachment at the RIGHT, and its two overlapping loose pointed ends to the LEFT. Keep the rightmost anchor thin, with a short horizontal section, in the same position in each cell. Equal lengths and scale in all eight cells. Only a modest wind wave moves through the fabric: 1 neutral as in the reference, 2 tips starting to lift, 3 tips lifted, 4 crest traveling out, 5 back to neutral, 6 dipping, 7 low point, 8 recovering to neutral. Keep all tips predominantly horizontal and pointing left. Match the reference's very dark warm grey-brown fabric, dark anime contour and a single broad understated shaded fold. This is a subtle small repeating flutter on a traveling character; avoid extreme silhouette changes and extra tails. Landscape 3:2 canvas with equal grid cells and very generous transparent gutters round each drawing. Genuine transparent background, no grid lines, no text or frame numbers, no color-coded marks, no effects or shadows.
```

## 动画制作

- **角色帧。** 关键帧只清理透明像素里的底色并规范 alpha。第二次生成的八种围巾形态分别对齐衣领。八帧共用关键帧的脸、帽子、护目镜、手、前叉、油箱和行李。在衣摆局部做周期形变，车轮在固定轮毂与轮缘之间重新绘制转动的辐条。
- **场景。** 两套均以同一组 RGBA 角色帧叠加到单独绘制的背景。FFmpeg 完成缩放、叠层和 GIF 编码。角色 PNG 保持固定坐标，成片里整车有 ±1 像素的上下颠簸。山脊的细部每圈向左移动 102 和 167 像素，近侧路面虚线移动 512 像素。排气在车尾淡入淡出。深色场景的弧形地平光位于山后，浅色场景的阴影位于轮胎下方。
- **取舍。** 两次模型结果都投入制作。早期辐条处理削弱了前挡泥板支杆，最终版本保留了支杆。浅色预览最初使用 192 色抖动编码，超过 300,000 字节。两种最终预览统一采用 128 色、无抖动，保留了 480 像素宽度和完整 24 帧。
- **造型差异。** 黄褐色外套、深绿色衣裤、双色旅行帽、护目镜、淡银紫油箱、墨绿挡泥板和绑带行李与 2017 版设定对应。重画的帽前檐比剧照突出，围巾尾部的剪影较尖，前叉与引擎也有简化。合成时重新排列了辐条，条数和交叉位置与官方设定有差别。

## 验证

逐帧放大检查脸、帽子、护目镜、衣摆、辐条、油箱和后部行李，同时比较八张 RGBA 图。脸与帽镜、外套肩袖与手、油箱、车灯前叉、行李主体、绑带和铺盖的固定取样区均与关键帧逐像素相同。八帧的围巾、衣摆和辐条取样区均有变化。包含下摆遮挡或辐条穿过处的行李边缘会随前后景的交叠产生微小变化。按 alpha ≥ 128 测得九张透明 PNG 的人车边界均为左 34、上 17、右 1504、下 1010 像素，右、下坐标不包含在内。

四个 GIF 均经 ffprobe 解码计数，并用 Pillow 检查帧延时与循环标志。每帧 100 毫秒，循环次数字段为 0，表示无限循环。24 帧两两不同。以相邻帧 RGB 通道平均绝对差衡量，两个大图在第 24 帧回到第 1 帧时的变化量均在各自普通帧间的范围内。

| 文件 | 尺寸 | ffprobe 解码帧数 | 平均帧率 | 时长 | 字节 |
| --- | --- | ---: | ---: | ---: | ---: |
| [kino-dark.gif](kino-dark.gif) | 896 × 352 | 24 | 10/1 | 2.400000 s | 788,105 |
| [kino-light.gif](kino-light.gif) | 896 × 352 | 24 | 10/1 | 2.400000 s | 873,205 |
| [preview-dark.gif](preview-dark.gif) | 480 × 189 | 24 | 10/1 | 2.400000 s | 254,002 |
| [preview-light.gif](preview-light.gif) | 480 × 189 | 24 | 10/1 | 2.400000 s | 288,608 |

以下所有路径均相对于本目录 `assets/kino/generated/`。

| 文件 | 尺寸 | 字节 |
| --- | --- | ---: |
| [keyframe.png](keyframe.png) | 1536 × 1024 | 1,292,285 |
| [frames/frame-01.png](frames/frame-01.png) | 1536 × 1024 | 1,249,656 |
| [frames/frame-02.png](frames/frame-02.png) | 1536 × 1024 | 1,247,392 |
| [frames/frame-03.png](frames/frame-03.png) | 1536 × 1024 | 1,252,180 |
| [frames/frame-04.png](frames/frame-04.png) | 1536 × 1024 | 1,256,834 |
| [frames/frame-05.png](frames/frame-05.png) | 1536 × 1024 | 1,256,538 |
| [frames/frame-06.png](frames/frame-06.png) | 1536 × 1024 | 1,256,451 |
| [frames/frame-07.png](frames/frame-07.png) | 1536 × 1024 | 1,257,843 |
| [frames/frame-08.png](frames/frame-08.png) | 1536 × 1024 | 1,254,252 |
| [contact-sheet.png](contact-sheet.png) | 1536 × 608 | 324,259 |
