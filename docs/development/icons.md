# 特别鸣谢

1. 把自包含的矢量图放在 `assets/icons/<id>.svg`，画布为 128 × 128。保留圆角和留白。避免脚本、外部资源、嵌入位图和重复 ID，渐变或蒙版 ID 加上图标名前缀。记录[来源和许可证](../../assets/icons/NOTICE.txt)。
2. 在 [src/icons.ts](../../src/icons.ts) 更新顺序和名称。三组 AI 图标渲染到主题图片，其他图标由 [thanks.ts](../../src/sections/thanks.ts) 合成 `tools.svg`。每枚图标各有名称和视图，NVIDIA 保持首位。
3. 构建后运行测试，检查图标悬停提示、换行和透明背景。网络面板应只下载一次混排图集。出现灰底或旧图时见[图片排障](../troubleshooting/svg-rendering/readme-images.md)。

[主页测试](../../scripts/profile.test.ts)会核对源 SVG 画布和资源引用、图集 ID、视图与工具顺序。主题切换、窄屏布局及网络请求次数按[预览步骤](../DEVELOPMENT.md#验证改动)人工确认。
