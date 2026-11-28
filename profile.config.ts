// Hand-written content for the profile. Live numbers (stars, languages, contributions…) come from
// the GitHub API at build time; everything a person would want to edit by hand lives here.

export interface ProjectEntry {
  repo: string; // repository name under `login`
  zh?: string; // optional Chinese name shown after the repo name
  desc: string;
}

export interface LinkEntry {
  label: string; // button text, e.g. '发邮件'
  href: string; // https://… or mailto:…
}

const config = {
  login: 'kinoward',
  name: 'KINO WARD',
  role: '前端开发者 · AI Agent 工具作者',
  intro: 'Web 前端出身，现在主要做 AI Agent 开发工具，让 Agent 在真实项目里长期好用。业余时间拍照、旅行。',
  status: '在路上',
  city: '杭州',
  coords: 'N30°15′ E120°10′',

  // Optional Chinese copy for the automatically discovered, owned non-fork repositories.
  projects: [
    { repo: 'dayu-harness-skill', zh: '大禹治库', desc: '把一次性的 AI 协作提示，沉淀成仓库里长期运行的治理规则' },
    { repo: 'midJourney-prompt-helper', desc: 'MidJourney 提示词组合助手' },
    { repo: 'dsh-plugin-subhub', desc: '为 DeepSeek Harness 接入 ChatGPT、Grok、Copilot 订阅账户' },
    { repo: 'macos-speech-fieldnotes', desc: 'macOS 端侧普通话识别：时间戳转写、视频字幕、实时中译英' },
    { repo: 'offline-watermark', desc: '在浏览器里离线给 PDF / JPEG 加水印，文件不上传' },
    { repo: 'human-overdrive', desc: 'Vibe Hacks #06 参赛作品，汽车与摩托 3D 竞速' },
    { repo: 'agent-skills', desc: '面向 Claude Code、Codex 等编程 Agent 的技能合集' },
    { repo: 'beijing-salary-calc', desc: '北京薪资个税计算器，顺带算出企业用工成本' },
    { repo: 'blog', desc: '个人博客' },
    { repo: 'Blog-back', desc: '个人知识库，记录与分享学习笔记' },
    { repo: 'crawlar-kegg-db', desc: 'KEGG 数据库爬虫，供学习使用' },
    { repo: 'kinoward', desc: '就是你正在看的这个主页' },
    { repo: 'university', desc: '大学课程学习笔记与复习资料' },
  ] satisfies ProjectEntry[],

  tech: {
    languages: ['TypeScript', 'Python', 'Swift', 'Shell', 'Markdown'],
    tools: [
      'React', 'Vue.js', 'Node.js', 'Vite', 'WXT', 'Tailwind', 'Sass', 'ECharts', 'Three.js',
      'WebAssembly', 'FFmpeg', 'Git', 'GitHub Actions', 'npm', 'Vercel', 'Claude Code', 'DeepSeek',
    ],
    interests: ['摄影', '旅行'],
  },
  comms: ['下一站去哪儿？', '这一站拍够了吗？', '油还够跑 300 公里', '今天提交了吗？', '前面有家咖啡馆'],

  contact: {
    headline: '欢迎交流与合作。',
    sub: 'Agent 工具、前端工程，或者聊聊摄影。',
    // Each link becomes a clickable button under the contact section. Empty = no buttons.
    links: [{ label: '发邮件', href: 'mailto:atomwangda@gmail.com' }] satisfies LinkEntry[],
  },
};

export default config;
