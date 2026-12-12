// Everything in this file is public. Only explicitly listed private projects get a locked title.
export interface Project {
  repo: string;
  desc: string;
  private?: true;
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

  // This dated aggregate is curated alongside the private project descriptions.
  privateSnapshot: '截至 2026-12-12，收录的 24 个私有项目中有 7 个已归档。此前 30、90、365 天内分别有 5、10、21 个仓库发生推送（含自动化）。主要使用 JavaScript、TypeScript、Python、HTML 和 Shell。',

  groups: [
    {
      title: 'AI 编程与开发工具',
      projects: [
        { repo: 'dayu-harness-skill', desc: '把反复交代的团队约定写进仓库，让编程助手按同一套规则工作' },
        { repo: 'agent-skills', desc: '把环境配置、代码提交和文档整理做成可复用的 Agent 技能' },
        { repo: 'claude-sentinel', desc: '为 Claude Code 提供安全防护', private: true },
        { repo: 'dsh-plugin-subhub', desc: '让 DeepSeek Harness 接入 ChatGPT、Grok 和 Copilot 订阅' },
        { repo: 'codex-milet-theme', desc: '在本地切换 Codex 主题', private: true },
        { repo: 'orca-bots', desc: '管理和校验 Orca 机器人配置', private: true },
        { repo: 'orca-sandbox', desc: '测试从 Issue 到 PR 的自动化流程', private: true },
      ],
    },
    {
      title: '影像与内容创作',
      projects: [
        { repo: 'offline-watermark', desc: '在浏览器里给 JPEG 和 PDF 加水印，文件不用上传' },
        { repo: 'macos-speech-fieldnotes', desc: '用 macOS 端侧语音识别生成视频字幕，支持普通话实时转译' },
        { repo: 'youtube-translate-tools', desc: '在浏览器里生成双语字幕', private: true },
        { repo: 'auto-media', desc: '从图文自动生成并发布视频', private: true },
        { repo: 'midJourney-prompt-helper', desc: '组合用于 Midjourney 绘图的提示词' },
        { repo: 'ai-prompt-web', desc: '整理生成式 AI 提示词', private: true },
        { repo: 'world-model-imagegen-research', desc: '从一张产品图出发，重建 3D 场景并测试不同机位的成像' },
      ],
    },
    {
      title: '网站与托管',
      projects: [
        { repo: 'kinoward', desc: '用 SVG 和 GitHub Actions 每天更新这份个人主页' },
        { repo: 'mistpage', desc: '为静态页面提供密码保护和访问统计', private: true },
        { repo: 'blog', desc: '记录开发实践和个人思考' },
        { repo: 'honey-demo', desc: '面向日本市场的家居服电商演示', private: true },
        { repo: 'clash-subscription-portal', desc: '管理订阅、工单和个人配置', private: true },
        { repo: 'developer-access', desc: '管理多端网络访问服务', private: true },
      ],
    },
    {
      title: '网络与数据',
      projects: [
        { repo: 'chrono-stream', desc: '按原始发布时间整理多语种信息流', private: true },
        { repo: 'Internet_worm_yhy', desc: '分阶段采集关键词检索结果', private: true },
        { repo: 'crawlar-kegg-db', desc: '采集 KEGG 数据的学习项目' },
        { repo: 'jms-nat-egress', desc: '记录网络链路测试结果', private: true },
        { repo: 'mihomo-vps-kit', desc: '整理网络配置与部署文档', private: true },
        { repo: 'firewall-network-proxy', desc: '早期网络代理项目', private: true },
      ],
    },
    {
      title: '应用与原型',
      projects: [
        { repo: 'human-overdrive', desc: '用北京路网制作的 3D 竞速游戏，独立参加 Vibe Hacks #06' },
        { repo: 'translate-everywhere', desc: '探索跨语言实时沟通', private: true },
        { repo: 'beijing-salary-calc', desc: '测算北京的税后工资和企业用工成本' },
        { repo: 'shuqian-harness', desc: '基于 DeepSeek Harness 的金融助手', private: true },
        { repo: 'jev-perp-lab', desc: '模拟永续合约交易决策', private: true },
        { repo: 'chatbot', desc: '用 Next.js 实现流式对话', private: true },
      ],
    },
    {
      title: '写作与学习',
      projects: [
        { repo: 'context-foundry', desc: '通过对话整理素材并生成文档', private: true },
        { repo: 'Blog-back', desc: '整理个人知识库和学习笔记' },
        { repo: 'wangda-story', desc: '用网页呈现个人经历与作品', private: true },
        { repo: 'html-starter', desc: '用奇幻冒险故事介绍 AI', private: true },
        { repo: 'university', desc: '汇总大学课程笔记与复习资料' },
        { repo: '2027-mainland-postgraduate-application-archive', desc: '整理硕士报考资料和专业比较记录', private: true },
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
