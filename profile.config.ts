// Only public repositories returned by GitHub can appear on the profile.
export interface Project {
  repo: string;
  desc: string;
}

export interface Group {
  title: string;
  projects: Project[];
}

const config = {
  login: 'kinoward',
  name: 'Kino Ward',
  intro: [
    '我是常驻杭州的前端与全栈工程师，最近在为 **AI 编程助手**写工具。',
    '我想把团队的开发约定留在仓库里。这样，换一个助手或开一个新会话，也不用从头交代。',
    '我喜欢摄影和旅行，也会写工具处理照片和视频。',
  ],

  groups: [
    {
      title: 'AI 编程与开发工具',
      projects: [
        { repo: 'dayu-harness-skill', desc: '把反复交代的团队约定写进仓库，让编程助手按同一套规则工作' },
        { repo: 'agent-skills', desc: '把环境配置、代码提交和文档整理做成可复用的 Agent 技能' },
        { repo: 'dsh-plugin-subhub', desc: '让 DeepSeek Harness 接入 ChatGPT、Grok 和 Copilot 订阅' },
      ],
    },
    {
      title: '影像与内容创作',
      projects: [
        { repo: 'offline-watermark', desc: '在浏览器里给 JPEG 和 PDF 加水印，文件不用上传' },
        { repo: 'macos-speech-fieldnotes', desc: '用 macOS 端侧语音识别生成视频字幕，支持普通话实时转译' },
        { repo: 'midJourney-prompt-helper', desc: '组合用于 Midjourney 绘图的提示词' },
        { repo: 'world-model-imagegen-research', desc: '从一张产品图出发，重建 3D 场景并测试不同机位的成像' },
      ],
    },
    {
      title: '网站与托管',
      projects: [
        { repo: 'kinoward', desc: '用 SVG 和 GitHub Actions 每天更新这份个人主页' },
        { repo: 'blog', desc: '记录开发实践和个人思考' },
      ],
    },
    {
      title: '网络与数据',
      projects: [
        { repo: 'crawlar-kegg-db', desc: '采集 KEGG 数据的学习项目' },
      ],
    },
    {
      title: '应用与原型',
      projects: [
        { repo: 'human-overdrive', desc: '用北京路网制作的 3D 竞速游戏，独立参加 Vibe Hacks #06' },
        { repo: 'beijing-salary-calc', desc: '测算北京的税后工资和企业用工成本' },
      ],
    },
    {
      title: '写作与学习',
      projects: [
        { repo: 'Blog-back', desc: '整理个人知识库和学习笔记' },
        { repo: 'university', desc: '汇总大学课程笔记与复习资料' },
      ],
    },
  ] satisfies Group[],

  thanks: {
    deepseek: '感谢梁文锋先生对开源 AI 的持续投入，以及深度求索团队对开源社区的贡献',
    assistants: '谢谢你们陪我写代码，尤其是我盯着报错发呆的时候',
    models: '感谢每一位推动基础模型发展、探索世界模型的研究者和开发者',
  },
};

// Direct URLs skip the per-image redirect from github.com, including on cache hits.
export const profileAssets = `https://raw.githubusercontent.com/${config.login}/${config.login}/main/assets/profile`;

export default config;
