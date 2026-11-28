// Account age leads the header, followed by public repository and audience metrics.
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { Doc } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { daysSince } from '../time.ts';

const W = 880;
const H = 136;
const fmt = (n: number) => n.toLocaleString('en-US');
const SCOPE = '公开仓库含 Fork，按归档状态分类；Stars 仅统计非 Fork 公开仓库。';

function metrics(data: ProfileData) {
  const archived = data.repos.filter(repo => repo.isArchived).length;
  return [
    { label: '公开仓库（未归档）', value: fmt(data.repos.length - archived) },
    { label: '公开仓库（已归档）', value: fmt(archived) },
    { label: '获得 Stars', value: fmt(data.stars) },
    { label: '关注者', value: fmt(data.followers) },
  ];
}

export function statsSummary(data: ProfileData): string {
  const counts = metrics(data).map(({ label, value }) => `${label} ${value}`);
  return `${config.name} 加入 GitHub ${fmt(daysSince(data.createdAt, data.generatedAt))} 天，${counts.join('，')}。${SCOPE}`;
}

export async function stats(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, H, statsSummary(data));
  const age = fmt(daysSince(data.createdAt, data.generatedAt));
  const x = 2;
  const ageSize = 48;
  const body = [
    `<path d="M0 .5H${W}M0 ${H - 0.5}H${W}" fill="none" stroke="${p.line}"/>`,
    d.text(age, { x, y: 59, size: ageSize, stack: 'title', fill: p.ink }),
    d.text('天', { x: x + measure(age, 'title', ageSize) + 8, y: 59, size: 20, stack: 'zhMed', fill: p.ink }),
    d.text('加入 GitHub 至今', { x, y: 86, size: 14, stack: 'body', fill: p.sub }),
    `<path d="M240 20v67" stroke="${p.line}"/>`,
    d.text(SCOPE, { x, y: 119, size: 12.5, stack: 'body', fill: p.sub }),
  ];
  for (const [i, { label, value }] of metrics(data).entries()) {
    const left = 268 + i * 159;
    body.push(
      d.text(value, { x: left, y: 59, size: 34, stack: 'title', fill: p.ink }),
      d.text(label, { x: left, y: 86, size: 14, stack: 'body', fill: p.sub }),
    );
  }
  return d.render('', body.join('\n'));
}
