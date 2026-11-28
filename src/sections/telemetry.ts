// Telemetry: contribution calendar with a scan bar, rolling totals, language bars,
// a mission log typed line by line from recent public activity, and a tech ticker.
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, r, truncate, wrap } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { shanghaiStamp } from '../time.ts';
import { ODOMETER_CSS, heading, odometer } from './common.ts';

const W = 1000;
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function contributionStats(days: ProfileData['calendar']['days']) {
  const active = days.filter((day) => day.count > 0).length;
  const byWeekday = Array<number>(7).fill(0);
  for (const day of days) byWeekday[new Date(`${day.date}T00:00:00Z`).getUTCDay()] += day.count;
  const busiest = active ? WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))] : '暂无';
  return { active, busiest };
}

const percentage = (share: number) => `${(share * 100).toFixed(1)}%`;
const logLine = (entry: ProfileData['log'][number]) => `[${shanghaiStamp(entry.at)}] ${entry.text}`;

export function telemetrySummary(data: ProfileData): string {
  const { active, busiest } = contributionStats(data.calendar.days);
  return [
    `近一年贡献 ${data.calendar.total} 次，分布在 ${active} 天。贡献最多的星期：${busiest}。`,
    `主要语言占比：${data.languages.map((l) => `${l.name} ${percentage(l.share)}`).join('、') || '暂无'}。`,
    `近期动态：${data.log.map(logLine).join('；') || '暂无'}。`,
    `技术栈：${config.tech.join('、')}。`,
  ].join('');
}

export async function telemetry(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const tickY = 520;
  const staticRows = wrap(config.tech.join(' · '), 'body', 13, W - 32);
  const staticBottom = tickY + 12 + Math.max(0, staticRows.length - 1) * 20;
  const d = new Doc(W, staticBottom + 28, telemetrySummary(data));
  const days = data.calendar.days;

  // Calendar: weeks as columns, Sunday on top, like GitHub.
  const pitch = 11.2;
  const size = 9;
  const top = 116;
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells = days
    .map((day, i) => {
      const k = i + offset;
      return `<rect x="${r(Math.floor(k / 7) * pitch)}" y="${r(top + (k % 7) * pitch)}" width="${size}" height="${size}" rx="1.5" fill="${p.heat[day.level]}"/>`;
    })
    .join('');
  const calW = Math.ceil((days.length + offset) / 7) * pitch;

  const { active, busiest } = contributionStats(days);

  const sy = 252;
  const kpis = `
${odometer(d, data.calendar.total.toLocaleString('en-US'), { x: 0, y: sy, size: 30, stack: 'num', fill: p.ink, clipId: 'kpi', delay: 0.5 })}
${d.text('近一年贡献', { x: 0, y: sy + 24, size: 11, stack: 'caps', fill: p.sub, tracking: 2 })}
${odometer(d, String(active), { x: 200, y: sy, size: 30, stack: 'num', fill: p.ink, clipId: 'kpi', delay: 0.7 })}
${d.text(' 天', { x: r(200 + measure(String(active), 'num', 30)), y: sy, size: 15, stack: 'body', fill: p.sub })}
${d.text('有贡献的天数', { x: 200, y: sy + 24, size: 11, stack: 'caps', fill: p.sub, tracking: 2 })}
${d.text(busiest, { x: 400, y: sy, size: 28, stack: 'zhMed', fill: p.ink })}
${d.text('贡献最多的星期', { x: 400, y: sy + 24, size: 11, stack: 'caps', fill: p.sub, tracking: 2 })}`;

  const langs = data.languages
    .map((l, i) => {
      const y = 118 + i * 34;
      const pct = percentage(l.share);
      return `${d.text(l.name, { x: 640, y, size: 13, stack: 'body', fill: p.ink })}
${d.text(pct, { x: W, y, size: 12, stack: 'mono', fill: p.sub, anchor: 'end' })}
<rect x="640" y="${y + 9}" width="360" height="2" fill="${p.line}"/>
<rect class="fill" x="640" y="${y + 9}" width="${r(360 * l.share)}" height="2" fill="${p.ink}" style="animation-delay:${r(0.3 + i * 0.15)}s"/>`;
    })
    .join('\n');

  // Mission log: each line types in during its slot of one shared cycle, then all clear and repeat.
  const logTop = 318;
  const lines = data.log.map((entry) => truncate(logLine(entry), 'mono', 12.5, 940));
  const per = lines.map((t) => Math.max(0.6, [...t].length * 0.035));
  const cycle = per.reduce((a, b) => a + b + 0.35, 0) + 4;
  let t = 0.6;
  const logCss: string[] = [];
  const logSvg = lines
    .map((line, i) => {
      const s = (t / cycle) * 100;
      const e = ((t + per[i]) / cycle) * 100;
      t += per[i] + 0.35;
      const w = measure(line, 'mono', 12.5);
      const n = [...line].length;
      logCss.push(`@keyframes l${i}{0%,${r(s)}%{transform:scaleX(0);animation-timing-function:steps(${n},end)}${r(e)}%,94%{transform:scaleX(1)}97%,100%{transform:scaleX(0)}}.l${i}{animation:l${i} ${r(cycle)}s infinite}`);
      return `<clipPath id="lc${i}"><rect class="l${i} tb" x="20" y="${logTop + 22 + i * 24 - 14}" width="${r(w + 2)}" height="20"/></clipPath>
<g clip-path="url(#lc${i})">${d.text(line, { x: 20, y: logTop + 22 + i * 24, size: 12.5, stack: 'mono', fill: i === lines.length - 1 ? p.ink : p.sub })}</g>`;
    })
    .join('\n');

  // Ticker: two copies of the list scroll left by exactly one copy's width.
  const items = config.tech.map((x) => x.toUpperCase());
  const gap = 34;
  let tx = 0;
  const one = items
    .map((it) => {
      const s = d.text(it, { x: r(tx), y: 0, size: 12.5, stack: 'caps', fill: p.ink, tracking: 3 }) + d.text('◆', { x: r(tx + measure(it, 'caps', 12.5, 3) + gap / 2 - 4), y: -2, size: 7, stack: 'body', fill: p.sub });
      tx += measure(it, 'caps', 12.5, 3) + gap;
      return s;
    })
    .join('');
  const css = `${BASE_CSS}${ODOMETER_CSS}
.scanc{animation:scanc 4s linear infinite}
@keyframes scanc{from{transform:translateX(-60px)}to{transform:translateX(${r(calW + 60)}px)}}
.fill{transform-box:fill-box;transform-origin:0 50%;animation:grow 1.4s cubic-bezier(.2,.7,.1,1) both}
@keyframes grow{from{transform:scaleX(0)}}
.tb{transform-box:fill-box;transform-origin:0 50%}
${logCss.join('\n')}
.tick{animation:tick ${r(tx / 30)}s linear infinite}
@keyframes tick{to{transform:translateX(-${r(tx)}px)}}
.cur{animation:blink 1s steps(1) infinite}
.ticker-static{display:none}
@media (prefers-reduced-motion:reduce){.ticker-motion{display:none}.ticker-static{display:inline}}
`;

  const body = `<defs>
<clipPath id="kpi"><rect x="0" y="${sy - 32}" width="600" height="40"/></clipPath>
<clipPath id="cal"><rect x="0" y="${top - 4}" width="${r(calW)}" height="${r(7 * pitch + 6)}"/></clipPath>
<linearGradient id="scanG" x1="0" x2="1"><stop offset="0" stop-color="${p.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${p.ink}" stop-opacity=".22"/><stop offset="1" stop-color="${p.ink}" stop-opacity="0"/></linearGradient>
<linearGradient id="fadeG" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="fade"><rect y="${tickY - 30}" width="${W}" height="44" fill="url(#fadeG)"/></mask>
</defs>
${heading(d, p, '03', 'Telemetry', '数据', 'Stats')}
${d.text('贡献日历 · 近一年', { x: 0, y: 100, size: 11, stack: 'caps', fill: p.sub, tracking: 2 })}
${d.text('语言占比 · 按代码量', { x: 640, y: 100 - 0, size: 11, stack: 'caps', fill: p.sub, tracking: 2 })}
<g class="fade">${cells}</g>
<g clip-path="url(#cal)"><rect class="scanc" x="0" y="${top - 4}" width="60" height="${r(7 * pitch + 6)}" fill="url(#scanG)"/></g>
<g class="rise" style="animation-delay:.3s">${kpis}</g>
${langs}
<rect x=".5" y="${logTop + 0.5}" width="${W - 1}" height="${lines.length * 24 + 26}" rx="6" fill="none" stroke="${p.line}"/>
${logSvg}
<rect class="cur" x="20" y="${logTop + 22 + lines.length * 24 - 12}" width="7" height="13" fill="${p.ink}"/>
<rect y="${tickY - 26}" width="${W}" height="1" fill="${p.line}"/>
<g class="ticker-motion"><rect y="${tickY + 12}" width="${W}" height="1" fill="${p.line}"/>
<g mask="url(#fade)"><g transform="translate(0 ${tickY})"><g class="tick"><g>${one}</g><g transform="translate(${r(tx)} 0)">${one}</g><g transform="translate(${r(tx * 2)} 0)">${one}</g></g></g></g></g>
<g class="ticker-static">${staticRows.map((row, i) => d.text(row, { x: W / 2, y: tickY + i * 20, size: 13, stack: 'body', fill: p.ink, anchor: 'middle' })).join('\n')}
<rect y="${staticBottom}" width="${W}" height="1" fill="${p.line}"/></g>`;
  return d.render(css, body);
}
