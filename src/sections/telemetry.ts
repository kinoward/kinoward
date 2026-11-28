import type { Day, ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { Doc, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { withHeatLevels } from '../year-window.ts';

const W = 880;
const LEFT = W * 0.04; // Weekday-label gutter, shared by both charts.
const GRID_WIDTH = W - LEFT;
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const number = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 1 });
const TOKEN_NOTES = [
  'Vibe Usage · 近 365 天已同步记录 · 含缓存读写',
  '灰格表示同步记录合计为 0，未同步的历史用量不在统计内。',
];
const HEAT = {
  contributions: {
    light: ['#e4e8eb', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
    dark: ['#252c34', '#0e4429', '#006d32', '#26a641', '#39d353'],
  },
  tokens: {
    light: ['#e4e8eb', '#a5d6ff', '#59aff0', '#2184cf', '#125b9c'],
    dark: ['#252c34', '#103964', '#16588c', '#238acc', '#54baff'],
  },
};

interface Calendar {
  name: keyof typeof HEAT;
  label: string;
  unit: string;
  days: Day[];
  total: number;
  offset: number;
  columns: number;
}

function calendar(name: Calendar['name'], label: string, unit: string, days: Day[], total: number): Calendar {
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  return { name, label, unit, days, total, offset, columns: Math.ceil((days.length + offset) / 7) };
}

export function calendars(data: ProfileData): Calendar[] {
  const github = calendar('contributions', 'GitHub 贡献', '次贡献', data.contributions.days, data.contributions.total);
  const usage = data.tokenUsage;
  if (!usage?.length) return [github];
  const days = withHeatLevels(usage.map(({ date, tokens }) => ({ date, count: tokens })));
  return [github, calendar('tokens', 'Token 用量', 'Token', days, usage.reduce((sum, day) => sum + day.tokens, 0))];
}

export function calendarSummary(chart: Calendar) {
  const summary = `${chart.label}，过去一年共 ${number.format(chart.total)} ${chart.unit}，活跃 ${chart.days.filter(d => d.count > 0).length} 天`;
  return chart.name === 'tokens' ? `${summary}。${TOKEN_NOTES.join('。')}` : summary;
}

function months(d: Doc, chart: Calendar, mode: Mode, pitch: number) {
  const starts: { column: number; month: number }[] = [];
  for (let column = 0; column < chart.columns; column++) {
    const day = chart.days[Math.max(0, column * 7 - chart.offset)];
    const month = Number(day.date.slice(5, 7));
    if (starts.at(-1)?.month !== month) starts.push({ column, month });
  }
  // Label each month's first Sunday column. A one-week fragment at either end has no room for a label.
  return starts.flatMap(({ column, month }, i) => {
    if ((starts[i + 1]?.column ?? chart.columns) - column < 2) return [];
    return d.text(`${month}月`, { x: LEFT + column * pitch + 1, y: 51, size: 13.5, stack: 'body', fill: PALETTES[mode].sub });
  }).join('');
}

export async function renderCalendar(mode: Mode, chart: Calendar) {
  const p = PALETTES[mode];
  const first = chart.name === 'contributions';
  const pitch = GRID_WIDTH / chart.columns;
  const gridHeight = 7 * pitch;
  const top = first ? 57 : 39;
  const d = new Doc(W, Math.ceil(top + gridHeight + 1 + (first ? 0 : 50)), calendarSummary(chart));
  const y = first ? 23 : 28;
  const value = first ? number.format(chart.total) : compact.format(chart.total);
  const valueX = 140;
  const unitX = valueX + measure(value, 'bodyMed', 23) + 6;
  const active = chart.days.filter(day => day.count > 0).length;
  const start = chart.days[0].date.replaceAll('-', '.');
  const end = chart.days.at(-1)!.date.replaceAll('-', '.');
  const colors = HEAT[chart.name][mode];
  const side = r(pitch * 0.8);
  const cells = chart.days.map((day, i) => {
    const slot = chart.offset + i;
    const x = r((Math.floor(slot / 7) + 0.1) * pitch);
    const y = r((slot % 7 + 0.1) * pitch);
    return `<rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${r(pitch * 0.13)}" fill="${colors[day.level]}"/>`;
  });

  // As on the original profile, one moving rectangle sweeps over a single static grid.
  const beam = r(pitch * 5);
  const css = `.scan{display:none}
@media(prefers-reduced-motion:no-preference){.scan{display:inline;animation:sweep 4s linear infinite}}
@keyframes sweep{from{transform:translateX(-${beam}px)}to{transform:translateX(${r(GRID_WIDTH)}px)}}`;
  return d.render(css, [
    d.text(chart.label, { x: 0, y, size: 21, stack: 'bodyMed', fill: p.ink }),
    d.text(value, { x: valueX, y, size: 23, stack: 'bodyMed', fill: p.ink }),
    d.text(first ? '次' : chart.unit, { x: unitX, y, size: 14, stack: 'body', fill: p.sub }),
    d.text(`活跃 ${active} 天`, { x: 312, y, size: 15, stack: 'body', fill: p.sub }),
    first ? d.text(`${start} — ${end}`, { x: W - 159, y, size: 13.5, stack: 'mono', fill: p.sub, anchor: 'end' }) : '',
    d.text('少', { x: W - 121, y, size: 13, stack: 'body', fill: p.sub, anchor: 'end' }),
    ...colors.map((fill, i) => `<rect x="${W - 112 + i * 18}" y="${y - 11}" width="13" height="13" rx="2" fill="${fill}"/>`),
    d.text('多', { x: W - 1, y, size: 13, stack: 'body', fill: p.sub, anchor: 'end' }),
    first ? months(d, chart, mode, pitch) : '',
    ...[1, 3, 5].map(row => d.text(WEEKDAYS[row], { x: 0, y: top + (row + 0.78) * pitch, size: 13, stack: 'body', fill: p.sub })),
    `<defs>
<clipPath id="grid"><rect width="${r(GRID_WIDTH)}" height="${r(gridHeight)}"/></clipPath>
<linearGradient id="beam"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white" stop-opacity="${mode === 'dark' ? '.16' : '.28'}"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
</defs>
<g transform="translate(${LEFT} ${top})">
<g class="days">${cells.join('\n')}</g>
<g clip-path="url(#grid)"><rect class="scan" width="${beam}" height="${r(gridHeight)}" fill="url(#beam)"/></g>
</g>`,
    ...(!first ? TOKEN_NOTES.map((note, i) => d.text(note, {
      x: 0, y: top + gridHeight + 22 + i * 20, size: 12.5, stack: 'body', fill: p.sub,
    })) : []),
  ].join('\n'));
}
