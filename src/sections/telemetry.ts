import { siGithub } from 'simple-icons';
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { Doc, esc, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { weeklyTotals, type Day } from '../year-window.ts';

const num = (n: number) => n.toLocaleString('en-US');
const active = (days: Day[]) => days.filter(day => day.count > 0).length;
const shortDate = (day: Day) => day.date.replaceAll('-', '.');

export function chartSummary({ contributions: gh, tokenUsage: usage }: ProfileData) {
  const github = `近 365 天 GitHub 贡献 ${num(gh.total)} 次，活跃 ${active(gh.days)} 天`;
  return usage ? `${github}。AI Token 用量 ${num(usage.total)}，含缓存读写` : github;
}

export function notes({ contributions: c, tokenUsage: usage }: ProfileData) {
  const total = c.commits + c.pullRequests + c.issues + c.reviews + c.repositories + c.restricted;
  const lines = [
    `过去 365 天的 GitHub 日历共 ${num(c.total)} 次贡献，分类统计共 ${num(total)} 次。两项均保留 GitHub 返回的原值。`,
    `提交 ${num(c.commits)} · 拉取请求 ${num(c.pullRequests)} · Issue ${num(c.issues)} · 评审 ${num(c.reviews)} · 建仓 ${num(c.repositories)} · 受限贡献 ${num(c.restricted)}`,
    '按周日到周六汇总，首尾周只计算统计范围内的日期。Stars 来自本人拥有的非 fork 公开仓库。',
  ];
  if (usage) {
    lines.push(`Vibe Usage 按新加坡时间统计，共 ${num(usage.total)} Token，含输入、输出、推理和缓存读写。无同步记录的日期按零计算，模型占比按总用量计算。`);
  }
  lines.push(esc(config.privateSnapshot));
  const range = `${shortDate(c.days[0])} — ${shortDate(c.days.at(-1)!)}`;
  return `<details>
<summary>${range} · 查看统计口径</summary>

${lines.join('\n\n')}

</details>`;
}

function plot(values: number[], width: number, height: number, color: string, line: string, bars: boolean) {
  const max = Math.max(...values, 1);
  const step = width / values.length;
  const x = (index: number) => r((index + 0.5) * step);
  const y = (value: number) => r(height * (1 - value / max));
  const grid = [0, 0.5, 1].map(f => `M0 ${r(f * height)}h${width}`).join('');
  const axes = `<path d="${grid}" stroke="${line}" stroke-dasharray="2 3" fill="none"/>`;
  if (bars) {
    return axes + values.map((value, i) => {
      const h = Math.max(0.6, height - y(value));
      return `<rect x="${r(x(i) - step * .35)}" y="${r(height - h)}" width="${r(step * .7)}" height="${r(h)}" rx="1" fill="${color}" opacity="${value ? r(.66 + .34 * value / max) : .25}"/>`;
    }).join('');
  }
  const points = values.map((value, i) => `${x(i)},${y(value)}`).join(' ');
  return `${axes}<linearGradient id="area" x2="0" y2="1">
    <stop stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity=".02"/>
  </linearGradient>
  <polygon points="${x(0)},${height} ${points} ${x(values.length - 1)},${height}" fill="url(#area)"/>
  <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const githubIcon = `<path fill="currentColor" d="${siGithub.path}"/>`;
const cpuIcon = `<g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round">
  <rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/>
  <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></g>`;

function fitModel(name: string, width: number, size: number) {
  if (measure(name, 'zh', size) <= width) return name;
  while (name && measure(name + '…', 'zh', size) > width) name = name.slice(0, -1);
  return name + '…';
}

export async function renderActivity(mode: Mode, data: ProfileData, narrow: boolean) {
  const { contributions: gh, tokenUsage: usage } = data;
  const p = PALETTES[mode];
  const w = narrow ? 180 : 413;
  const h = narrow ? 276 : 218;
  const pad = narrow ? 10 : 16;
  const gap = narrow ? 8 : 16;
  const doc = new Doc(usage ? 2 * w + gap : w, h, chartSummary(data));
  const label = (s: string, x: number, y: number, size: number, bold = false, anchor: 'start' | 'end' | 'middle' = 'start') =>
    doc.text(s, { x, y, size, stack: bold ? 'zhMed' : 'zh', fill: bold ? p.ink : p.sub, anchor, bold });

  function panel(right: boolean, days: Day[], content: string) {
    const color = right ? p.blue : p.green;
    const title = right ? 'AI Token 用量' : 'GitHub';
    const footer = right ? '每周用量 · Vibe Usage' : '每周贡献 · GitHub';
    const height = narrow ? 41 : 49;
    return `<g transform="translate(${right ? w + gap : 0} 0)">
      <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="7" fill="url(#surface)" stroke="${p.line}"/>
      <g transform="translate(${pad} 15) scale(.72)" color="${color}">${right ? cpuIcon : githubIcon}</g>
      ${label(title, pad + 23, 29, 14, true)}
      ${content}
      <g transform="translate(${pad} ${h - 35 - height})">${plot(weeklyTotals(days), w - pad * 2, height, color, p.line, !right)}</g>
      ${label(footer, pad, h - 12, 11)}
    </g>`;
  }

  const countSize = narrow ? 23 : 27;
  const subSize = narrow ? 10.5 : 12;
  const cx = narrow ? w / 2 : w - 64;
  const cy = narrow ? 152 : 82;
  const radius = narrow ? 32 : 35;
  const activity = active(gh.days);
  const ring = `<g fill="none" stroke-width="5">
    <circle cx="${cx}" cy="${cy}" r="${radius}" stroke="${p.line}"/>
    <circle cx="${cx}" cy="${cy}" r="${radius}" stroke="${p.green}" pathLength="100" stroke-dasharray="${r(100 * activity / gh.days.length)} 100" stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})"/>
  </g>${label(String(activity), cx, cy + 1, 17, true, 'middle')}${label('活跃天数', cx, cy + 16, 10, false, 'middle')}`;
  const contributions = num(gh.total);
  let body = `<linearGradient id="surface" x2="1" y2="1"><stop stop-color="${p.surface}"/><stop offset="1" stop-color="${p.background}"/></linearGradient>`;
  body += panel(false, gh.days,
    label(contributions, pad, 66, countSize, true) +
    label('次贡献', pad + measure(contributions, 'zhMed', countSize) + 8, 65, 12) +
    label(`${num(gh.commits)} 次提交　${num(gh.pullRequests)} 个 PR`, pad, 88, subSize) +
    label(`${num(data.stars)} Stars　${num(data.followers)} 位关注者`, pad, 107, subSize) + ring);

  if (usage) {
    const amount = (usage.total / 1e8).toFixed(2);
    const modelSize = narrow ? 10 : 11;
    const x = narrow ? pad : w - pad - 190;
    const width = w - pad - x;
    const ranks = usage.topModels.map(({ name, tokens }, i) => {
      const y = (narrow ? 118 : 54) + i * (narrow ? 27 : 26);
      const ratio = tokens / usage.total;
      const bar = `x="${x}" y="${y + 6}" height="3" rx="1.5"`;
      return label(fitModel(name, width - 43, modelSize), x, y, modelSize) +
        label(`${(100 * ratio).toFixed(1)}%`, w - pad, y, modelSize, false, 'end') +
        `<rect ${bar} width="${width}" fill="${p.line}"/><rect ${bar} width="${r(width * ratio)}" fill="${p.blue}"/>`;
    }).join('');
    body += panel(true, usage.days,
      label(amount, pad, 66, countSize, true) +
      label('亿', pad + measure(amount, 'zhMed', countSize) + 6, 65, 16, true) +
      label(`${active(usage.days)} 天有记录`, pad, 88, subSize) +
      label('含缓存读写', narrow ? 94 : pad, narrow ? 88 : 107, subSize) + ranks);
  }
  return doc.render(body);
}
