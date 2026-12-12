import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { assistants, featured, models, tools } from '../icons.ts';
import { measure } from '../fonts.ts';
import { Doc, dataUri, esc } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';

export const labels = {
  deepseek: featured[1],
  assistants: assistants.map(([, name, company]) => `${name} · ${company}`).join('，'),
  models: models.map(([, , full]) => full).join('，'),
};

const TILE = 128;
const ICONS = join(import.meta.dirname, '../../assets/icons');
// These logos either only have a bitmap source or are smaller as a bitmap at this size.
const bitmaps = new Set(['lingbot-world', 'iterm2', 'vibe-usage', 'zustand', 'pillow', 'vuepress', 'auth-js', 'imagemagick']);

function icon(id: string, x: number, y: number, size: number) {
  if (bitmaps.has(id)) {
    const url = dataUri(join(ICONS, id + '.png'), 'image/png');
    return `<image href="${url}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  }
  const svg = readFileSync(join(ICONS, id + '.svg'), 'utf8').trim();
  return `<g transform="translate(${x} ${y}) scale(${size / TILE})">${svg}</g>`;
}

export async function renderThanks(row: keyof typeof labels, mode: Mode, narrow: boolean) {
  const p = PALETTES[mode];
  const w = narrow ? 368 : 842;
  const heights = { deepseek: 55, assistants: narrow ? 86 : 47, models: narrow ? 197 : 62 };
  const doc = new Doc(w, heights[row], labels[row]);
  const label = (s: string, x: number, y: number, size: number, bold = false, centered = false) =>
    doc.text(s, { x, y, size, stack: bold ? 'zhMed' : 'zh', fill: bold ? p.ink : p.sub,
      anchor: centered ? 'middle' : 'start', bold });

  if (row === 'deepseek') {
    const [id, name] = featured;
    const left = (w - 65 - measure(name, 'zhMed', 24)) / 2;
    return doc.render(icon(id, left, 0, 54) + label(name, left + 65, 36, 24, true));
  }
  if (row === 'assistants') {
    return doc.render(assistants.map(([id, name, company], i) => {
      const center = (i + .5) * w / assistants.length;
      if (narrow) {
        return icon(id, center - 20, 0, 40) + label(name, center, 60, 14, true, true) + label(company, center, 77, 9.5, false, true);
      }
      const left = center - (55 + Math.max(measure(name, 'zhMed', 16), measure(company, 'zh', 12))) / 2;
      return icon(id, left, 1, 44) + label(name, left + 55, 21, 16, true) + label(company, left + 55, 39, 12);
    }).join(''));
  }
  const columns = narrow ? 3 : models.length;
  return doc.render(models.map(([id, name], i) => {
    const center = (i % columns + .5) * w / columns;
    const top = Math.floor(i / columns) * 68;
    return icon(id, center - 18.5, top, 37) + label(name, center, top + 55, 12, false, true);
  }).join(''));
}

// A square intrinsic size keeps GitHub's height:auto rule from stretching each view.
export function toolSprite() {
  const columns = Math.ceil(Math.sqrt(tools.length));
  const side = columns * TILE;
  const cells = tools.map(([id], i) => {
    const x = (i % columns) * TILE;
    const y = Math.floor(i / columns) * TILE;
    return `<view id="${id}" viewBox="${x} ${y} ${TILE} ${TILE}"/>${icon(id, x, y, TILE)}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}">
${cells.join('\n')}
</svg>\n`;
}

// The browser fetches one file. Each fragment selects one tile, retaining native wrapping and titles.
export function toolGrid() {
  return '<p align="center">\n' + tools.map(([id, name]) =>
    `<img src="assets/profile/tools.svg#${id}" alt="${esc(name)}" title="${esc(name)}" width="48" height="48">`
  ).join('') + '\n</p>';
}
