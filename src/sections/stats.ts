// Spec strip under the hero: five big numbers that roll into place.
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { daysSince } from '../time.ts';
import { ODOMETER_CSS, odometer } from './common.ts';

const W = 1000;
const H = 112;
const fmt = (n: number) => n.toLocaleString('en-US');

function statCells(data: ProfileData) {
  return [
    { value: fmt(data.stars), prefix: '', suffix: ' ★', label: 'STARS' },
    { value: fmt(data.followers), prefix: '', suffix: '', label: '关注者' },
    { value: fmt(data.publicRepos), prefix: '', suffix: '', label: '公开仓库' },
    { value: fmt(daysSince(data.createdAt, data.generatedAt)), prefix: 'T+ ', suffix: ' 天', label: '加入 GITHUB 至今' },
    { value: fmt(data.calendar.total), prefix: '', suffix: '', label: '近一年贡献' },
  ];
}

export function statsSummary(data: ProfileData): string {
  const values = statCells(data).map((c) => `${c.label} ${c.value}${c.suffix}`);
  return `${config.name} 的 GitHub 数据。${values.join('，')}。`;
}

export async function stats(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, H, statsSummary(data));
  const cells = statCells(data);
  const cw = W / cells.length;
  const y = 58;
  const size = 34;
  const out: string[] = [];
  cells.forEach((c, i) => {
    const cx = cw * i + cw / 2;
    const pw = c.prefix ? measure(c.prefix, 'num', 20) : 0;
    const vw = measure(c.value, 'num', size);
    const sw = c.suffix ? measure(c.suffix, 'body', 16) : 0;
    let x = cx - (pw + vw + sw) / 2;
    const g: string[] = [];
    if (c.prefix) g.push(d.text(c.prefix, { x, y, size: 20, stack: 'num', fill: p.sub }));
    x += pw;
    g.push(odometer(d, c.value, { x, y, size, stack: 'num', fill: p.ink, clipId: 'row', delay: 0.4 + i * 0.12 }));
    x += vw;
    if (c.suffix) g.push(d.text(c.suffix, { x, y, size: 16, stack: 'body', fill: p.sub }));
    g.push(d.text(c.label, { x: cx, y: 86, size: 11, stack: 'caps', fill: p.sub, tracking: 2.2, anchor: 'middle' }));
    out.push(`<g class="rise" style="animation-delay:${r(0.1 + i * 0.08)}s">${g.join('')}</g>`);
    if (i) out.push(`<rect x="${r(cw * i)}" y="14" width="1" height="${H - 28}" fill="${p.line}"/>`);
  });
  const body = `<defs><clipPath id="row"><rect x="0" y="${y - size - 2}" width="${W}" height="${size + 12}"/></clipPath></defs>
<rect y="0" width="${W}" height="1" fill="${p.line}"/><rect y="${H - 1}" width="${W}" height="1" fill="${p.line}"/>
${out.join('\n')}`;
  return d.render(BASE_CSS + ODOMETER_CSS, body);
}
