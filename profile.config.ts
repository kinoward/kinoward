// Hand-written content for the profile. Live numbers (stars, languages, contributions…) come from
// the GitHub API at build time; everything a person would want to edit by hand lives here.

export interface ProjectEntry {
  repo: string; // repository name under `login`
  zh?: string; // optional Chinese name shown after the repo name
  desc: string; // one-line description (truncated to fit)
  category: string;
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

  rider: {
    designation: 'KINO',
    role: '前端开发者 · Agent 工具作者',
    vehicle: '赫尔墨斯 · 会说话的摩托',
    payload: '相机 · 笔记本电脑 · 咖啡',
    headings: ['京都', '大理', '冰岛', '新疆', '？'],
    credit: '参考 2017 版动画 · Codex 重绘',
  },

  // Shown in this order after sorting by stars (desc). Repos missing from GitHub are skipped.
  projects: [
    { repo: 'dayu-harness-skill', zh: '大禹治库', desc: '把一次性的 AI 协作提示，沉淀成仓库里长期运行的治理规则', category: 'Agent 工具' },
    { repo: 'midJourney-prompt-helper', desc: 'MidJourney 提示词组合助手', category: 'Web 工具' },
    { repo: 'dsh-plugin-subhub', desc: '为 DeepSeek Harness 接入 ChatGPT、Grok、Copilot 订阅账户', category: 'Agent 插件' },
    { repo: 'macos-speech-fieldnotes', desc: 'macOS 端侧普通话识别：时间戳转写、视频字幕、实时中译英', category: '桌面工具' },
    { repo: 'offline-watermark', desc: '在浏览器里离线给 PDF / JPEG 加水印，文件不上传', category: 'Web 工具' },
    { repo: 'human-overdrive', desc: 'Vibe Hacks #06 参赛作品，汽车与摩托 3D 竞速', category: '游戏' },
    { repo: 'agent-skills', desc: '面向 Claude Code、Codex 等编程 Agent 的技能合集', category: 'Agent 工具' },
    { repo: 'beijing-salary-calc', desc: '北京薪资个税计算器，顺带算出企业用工成本', category: 'Web 工具' },
    { repo: 'kinoward', desc: '就是你正在看的这个主页', category: '主页' },
  ] satisfies ProjectEntry[],
  activeWithinDays: 183, // pushed within this many days → 运行中, otherwise 已入轨

  tech: ['React', 'TypeScript', 'Node.js', 'Python', 'Swift', 'Shell', 'WXT', 'Vite', 'Tailwind', 'Vercel', 'Claude Code', 'DeepSeek', '摄影', '旅行'],
  comms: ['下一站去哪儿？', '这一站拍够了吗？', '油还够跑 300 公里', '今天提交了吗？', '前面有家咖啡馆'],

  contact: {
    headline: '欢迎交流与合作。',
    sub: 'Agent 工具、前端工程，或者聊聊摄影。',
    // Each link becomes a clickable button under the contact section. Empty = no buttons.
    links: [] as LinkEntry[],
  },
};

export default config;
