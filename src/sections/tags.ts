import {
  siApacheecharts, siClaudecode, siCss, siDeepseek, siFfmpeg, siGit, siGithubactions,
  siJavascript, siMarkdown, siNodedotjs, siNpm, siPython, siReact, siSass, siSwift,
  siTailwindcss, siThreedotjs, siTypescript, siVercel, siVite, siVuedotjs, siWebassembly,
  siWxt, type SimpleIcon,
} from 'simple-icons';
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { Doc, esc, r } from '../svg.ts';
import { PALETTES, type Mode, type Palette } from '../theme.ts';

const W = 880;
const COLUMNS = 13;
const GAP = 7;
const SIDE = (W - 2 - GAP * (COLUMNS - 1)) / COLUMNS;
const GRID_TOP = 83;

const brands: Record<string, SimpleIcon> = {
  TypeScript: siTypescript, JavaScript: siJavascript, CSS: siCss, Python: siPython, Swift: siSwift,
  Markdown: siMarkdown, React: siReact, 'Vue.js': siVuedotjs, 'Node.js': siNodedotjs, Vite: siVite,
  WXT: siWxt, Tailwind: siTailwindcss, Sass: siSass, ECharts: siApacheecharts, 'Three.js': siThreedotjs,
  WebAssembly: siWebassembly, FFmpeg: siFfmpeg, Git: siGit, 'GitHub Actions': siGithubactions,
  npm: siNpm, Vercel: siVercel, 'Claude Code': siClaudecode, DeepSeek: siDeepseek,
};

// These generic activities use our own 24×24 pictograms.
const pictograms: Record<string, string> = {
  Shell: '<rect x="2" y="3" width="20" height="17" rx="3"/><path d="m6 8 4 4-4 4m7 0h5"/>',
  摄影: '<path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4.5"/>',
  旅行: '<circle cx="12" cy="12" r="9.5"/><path d="m16.8 7.2-3.1 6.5-6.5 3.1 3.1-6.5Z"/>',
};

function tagGroups(data: ProfileData) {
  const languages = [...data.languages.map(language => language.name), ...config.tech.languages];
  const seen = new Set<string>();
  return [
    { label: '语言', values: languages },
    { label: '工具', values: config.tech.tools },
    { label: '兴趣', values: config.tech.interests },
  ].map(group => ({
    label: group.label,
    values: group.values.filter(value => {
      const key = value.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  })).filter(group => group.values.length);
}

export function tagsSummary(data: ProfileData): string {
  return tagGroups(data).map(group => `${group.label} · ${group.values.join('、')}`).join('。');
}

function tile(d: Doc, p: Palette, label: string, i: number): string {
  const x = 1 + (i % COLUMNS) * (SIDE + GAP);
  const y = GRID_TOP + Math.floor(i / COLUMNS) * (SIDE + GAP);
  const center = SIDE / 2;
  const brand = brands[label];
  const symbol = brand ? `<path d="${brand.path}"/>` : pictograms[label];
  const icon = symbol
    ? `<svg x="${r(center - 14.5)}" y="7" width="29" height="29" viewBox="0 0 24 24"
        ${brand ? `fill="${p.ink}"` : `fill="none" stroke="${p.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`}>${symbol}</svg>`
    : d.text(label.slice(0, 2).toUpperCase(), { x: center, y: 34, size: 24, stack: 'title', fill: p.ink, anchor: 'middle' });
  const fontSize = Math.min(11.5, 11.5 * (SIDE - 6) / measure(label, 'body', 11.5));
  return `<g transform="translate(${r(x)} ${r(y)})">
<rect width="${r(SIDE)}" height="${r(SIDE)}" rx="9" fill="${p.heat[0]}" stroke="${p.line}"/>
${icon}
${d.text(label, { x: center, y: 51, size: r(fontSize), stack: 'body', fill: p.ink, anchor: 'middle' })}
</g>`;
}

export async function tags(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const labels = tagGroups(data).flatMap(group => group.values);
  const d = new Doc(W, 0, tagsSummary(data));
  const credits = labels.map(label => brands[label]).filter(Boolean).map(icon =>
    `${icon.title}: ${icon.source}${icon.license ? ` (${icon.license.type}, ${icon.license.url})` : ''}`);
  const body = [
    `<metadata>${esc(['Monochrome brand artwork via Simple Icons. Git logo by Jason Long.', ...credits].join('\n'))}</metadata>`,
    d.text('TOOLBOX', { x: 2, y: 18, size: 12, stack: 'caps', tracking: 2, fill: p.sub }),
    d.text('技术与兴趣', { x: 0, y: 53, size: 24, stack: 'bodyMed', fill: p.ink }),
    `<path d="M0 69H${W}" stroke="${p.line}"/>`,
  ];
  body.push(...labels.map((label, i) => tile(d, p, label, i)));
  const y = GRID_TOP + Math.ceil(labels.length / COLUMNS) * (SIDE + GAP);
  body.push(
    `<path d="M0 ${y + 8.5}H${W}" stroke="${p.line}"/>`,
    d.text(`${config.name} © ${new Date(data.generatedAt).getUTCFullYear()}`, {
      x: 1, y: y + 37, size: 12, stack: 'caps', fill: p.sub, tracking: 2,
    }),
    d.text(`GITHUB.COM/${config.login.toUpperCase()}`, {
      x: W - 1, y: y + 37, size: 12, stack: 'caps', fill: p.sub, tracking: 2, anchor: 'end',
    }),
  );
  d.height = y + 47;
  return d.render('', body.join('\n'));
}
