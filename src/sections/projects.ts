// Project manifest: a header image plus one image per row (so each row can be its own link).
import config, { type ProjectEntry } from '../../profile.config.ts';
import type { ProfileData, Repo } from '../data.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, r, truncate } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { heading } from './common.ts';

const W = 1000;
const COL = { no: 4, name: 40, desc: 296, cat: 680, lang: 768, stars: 884, status: 900, arrow: 996 };

export interface Row extends ProjectEntry {
  stars: number;
  language: string | null;
  active: boolean;
}

export function projectRows(data: ProfileData): Row[] {
  const byName = new Map<string, Repo>(data.repos.map((x) => [x.name, x]));
  const now = Date.parse(data.generatedAt);
  return config.projects
    .filter((e) => byName.has(e.repo))
    .map((e) => {
      const repo = byName.get(e.repo)!;
      return { ...e, stars: repo.stars, language: repo.language, active: now - Date.parse(repo.pushedAt) < config.activeWithinDays * 86_400_000 };
    })
    .sort((a, b) => b.stars - a.stars);
}

export async function projectsHead(mode: Mode, data: ProfileData, shown: number): Promise<string> {
  const p = PALETTES[mode];
  const H = 152;
  const d = new Doc(W, H, '我做的东西：项目清单');
  const meta = `${data.publicRepos} 个公开仓库 · 精选 ${shown} 个 · 按 STARS 排序`;
  const legend = [
    { label: `运行中 = 近 ${config.activeWithinDays} 天有推送`, color: p.green },
    { label: `已入轨 = 近 ${config.activeWithinDays} 天无推送`, color: p.sub },
  ];
  let x = W;
  const legendSvg = legend
    .reverse()
    .map((l) => {
      const w = measure(l.label, 'caps', 11, 1.6);
      x -= w;
      const t = d.text(l.label, { x, y: 104, size: 11, stack: 'caps', fill: p.sub, tracking: 1.6 }) + `<circle cx="${r(x - 9)}" cy="100" r="3" fill="${l.color}"/>`;
      x -= 30;
      return t;
    })
    .join('');
  const cols: [string, number, 'start' | 'end'][] = [
    ['NO.', COL.no, 'start'],
    ['项目', COL.name, 'start'],
    ['说明', COL.desc, 'start'],
    ['类别', COL.cat, 'start'],
    ['语言', COL.lang, 'start'],
    ['★', COL.stars, 'end'],
    ['状态', COL.status, 'start'],
  ];
  const body = `${heading(d, p, '02', 'Missions', '我做的东西', 'Projects')}
${d.text(meta, { x: 2, y: 104, size: 11.5, stack: 'caps', fill: p.sub, tracking: 1.6 })}
${legendSvg}
<rect y="118" width="${W}" height="1" fill="${p.ink}"/>
${cols.map(([t, cx, anchor]) => d.text(t, { x: cx, y: 140, size: 10.5, stack: 'caps', fill: p.sub, tracking: 2, anchor })).join('')}
<rect y="${H - 1}" width="${W}" height="1" fill="${p.line}"/>`;
  return d.render(BASE_CSS, body);
}

export async function projectRow(mode: Mode, row: Row, index: number): Promise<string> {
  const p = PALETTES[mode];
  const H = 48;
  const d = new Doc(W, H, `${row.repo}：${row.desc}`);
  const y = 30;
  const nameW = measure(row.repo, 'bodyMed', 15);
  const zh = row.zh && nameW + 8 + measure(row.zh, 'body', 13) < COL.desc - COL.name - 16 ? row.zh : '';
  const name = truncate(row.repo, 'bodyMed', 15, COL.desc - COL.name - 16);
  const desc = truncate(row.desc, 'body', 13.5, COL.cat - COL.desc - 22);
  const status = row.active ? '运行中' : '已入轨';
  const delay = r(index * 0.09);
  const css = `${BASE_CSS}
.slide{animation:slide .7s cubic-bezier(.2,.7,.1,1) both;animation-delay:${delay}s}
@keyframes slide{from{opacity:0;transform:translateX(-18px)}}
.sweep{animation:sweep 5s linear infinite;animation-delay:${r(1.2 + index * 0.32)}s;transform:translateY(-${H}px)}
@keyframes sweep{0%{transform:translateY(-${H}px)}10%,100%{transform:translateY(${H}px)}}
.ne{animation:ne 1.4s ease-in-out infinite}
@keyframes ne{50%{transform:translate(3px,-3px)}}
`;
  const body = `<defs><linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${p.ink}" stop-opacity=".07"/><stop offset="1" stop-color="${p.ink}" stop-opacity="0"/></linearGradient></defs>
<rect class="sweep" width="${W}" height="${H}" fill="url(#sw)"/>
<g class="slide">
${d.text(String(index + 1).padStart(2, '0'), { x: COL.no, y, size: 12, stack: 'mono', fill: p.sub })}
${d.text(name, { x: COL.name, y, size: 15, stack: 'bodyMed', fill: p.ink })}
${zh ? d.text(zh, { x: r(COL.name + nameW + 8), y, size: 13, stack: 'body', fill: p.sub }) : ''}
${d.text(desc, { x: COL.desc, y, size: 13.5, stack: 'body', fill: p.sub })}
${d.text(row.category.toUpperCase(), { x: COL.cat, y, size: 11.5, stack: 'caps', fill: p.sub, tracking: 1.6 })}
${d.text(row.language ?? '—', { x: COL.lang, y, size: 12, stack: 'mono', fill: p.sub })}
${d.text(String(row.stars), { x: COL.stars, y, size: 15, stack: 'num', fill: p.ink, anchor: 'end' })}
<circle cx="${COL.status + 3}" cy="${y - 4}" r="3" fill="${row.active ? p.green : p.sub}"${row.active ? ' class="blink"' : ''}/>
${d.text(status, { x: COL.status + 12, y, size: 11.5, stack: 'caps', fill: p.ink, tracking: 1.6 })}
<g class="ne">${d.text('↗', { x: COL.arrow, y, size: 16, stack: 'body', fill: p.ink, anchor: 'end' })}</g>
</g>
<rect y="${H - 1}" width="${W}" height="1" fill="${p.line}"/>`;
  return d.render(css, body);
}
