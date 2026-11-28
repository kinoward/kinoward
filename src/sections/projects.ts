// Each project is rendered separately so the README can link the whole row.
import config, { type ProjectEntry } from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure, type Stack } from '../fonts.ts';
import { Doc, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';

const W = 880;
const ROW_HEIGHT = 40;
const DESCRIPTION_X = 262;

export interface Row extends ProjectEntry {
  stars: number;
}

export function projectRows(data: ProfileData): Row[] {
  const copy = new Map<string, ProjectEntry>(config.projects.map(entry => [entry.repo, entry]));
  return data.repos
    .filter(repo => !repo.isArchived && !repo.isFork)
    .map(repo => {
      const entry = copy.get(repo.name);
      return { repo: repo.name, zh: entry?.zh, desc: entry?.desc ?? repo.description ?? '', stars: repo.stars };
    })
    .sort((a, b) => b.stars - a.stars || a.repo.localeCompare(b.repo, 'en'));
}

export async function projectsHead(mode: Mode, shown: number): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, 50, '我做的东西');
  const detail = `${shown} 个自建公开仓库 · 按 Stars 排序`;
  return d.render('', [
    d.text('我做的东西', { x: 2, y: 32, size: 24, stack: 'zhMed', fill: p.ink }),
    d.text(detail, { x: W - 3, y: 32, size: 14, stack: 'body', anchor: 'end', fill: p.sub }),
    `<path d="M0 49.5H${W}" stroke="${p.strong}"/>`,
  ].join('\n'));
}

/** Preserve the full label whenever it fits. Only overflow reserves space for an ellipsis. */
function fitLine(text: string, stack: Stack, size: number, max: number): string {
  const line = text.replace(/\s+/gu, ' ').trim();
  if (measure(line, stack, size) <= max) return line;
  const room = max - measure('…', stack, size);
  if (room <= 0) return '';
  let shown = '';
  let width = 0;
  for (const ch of line) {
    width += measure(ch, stack, size);
    if (width > room) break;
    shown += ch;
  }
  return shown.trimEnd() + '…';
}

export async function projectRow(mode: Mode, row: Row): Promise<string> {
  const p = PALETTES[mode];
  const starsRight = W - 42;
  const stars = row.stars.toLocaleString('en-US');
  const starX = starsRight - measure(stars, 'num', 17) - 21;
  const nameRight = row.desc ? DESCRIPTION_X - 16 : starX - 16;
  const name = fitLine(row.repo, 'bodyMed', 18, nameRight - 2);
  const aliasX = 2 + measure(name, 'bodyMed', 18) + 10;
  const alias = row.zh ? fitLine(row.zh, 'zh', 14, nameRight - aliasX) : '';
  const desc = fitLine(row.desc, 'body', 16, starX - DESCRIPTION_X - 16);
  const d = new Doc(W, ROW_HEIGHT, [row.repo, row.zh, row.desc, `${stars} Stars`].filter(Boolean).join(' · '));

  return d.render('', [
    d.text(name, { x: 2, y: 26, size: 18, stack: 'bodyMed', fill: p.ink }),
    alias ? d.text(alias, { x: aliasX, y: 26, size: 14, stack: 'zh', fill: p.sub }) : '',
    desc ? d.text(desc, { x: DESCRIPTION_X, y: 26, size: 16, stack: 'body', fill: p.sub }) : '',
    `<path transform="translate(${r(starX)} 12) scale(.85)" d="m9 1 2.5 5.2 5.8.9-4.2 4.1 1 5.8L9 14.2l-5.1 2.8 1-5.8L.7 7.1l5.8-.9Z" fill="none" stroke="${p.sub}" stroke-width="1.6" stroke-linejoin="round"/>`,
    d.text(stars, { x: starsRight, y: 26, size: 17, stack: 'num', anchor: 'end', fill: row.stars === 0 ? p.sub : p.ink }),
    `<path transform="translate(${W - 18} 13)" d="M1 12 12 1M3 1h9v9" fill="none" stroke="${p.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M0 ${ROW_HEIGHT - 0.5}H${W}" stroke="${p.line}"/>`,
  ].join('\n'));
}
