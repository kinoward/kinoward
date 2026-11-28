// Entry point: fetch data → render every section in both themes → write SVGs and README.md.
//   GITHUB_TOKEN=… node src/build.ts        live data (token needs only public read access)
//   node src/build.ts --offline               reuse .cache/data.json from the last live run
import { existsSync, mkdirSync, renameSync, rmdirSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import config from '../profile.config.ts';
import { fetchFonts } from '../scripts/fetch-fonts.ts';
import { fetchData, type ProfileData } from './data.ts';
import { button } from './sections/buttons.ts';
import { contact } from './sections/contact.ts';
import { hero } from './sections/hero.ts';
import { projectRow, projectRows, projectsHead } from './sections/projects.ts';
import { stats, statsSummary } from './sections/stats.ts';
import { tags, tagsSummary } from './sections/tags.ts';
import { calendars, calendarSummary, renderCalendar } from './sections/telemetry.ts';
import { esc } from './svg.ts';
import { MODES, type Mode } from './theme.ts';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'assets', 'profile');
const CACHE_DIR = join(ROOT, '.cache');
const CACHE = join(CACHE_DIR, 'data.json');
const PUBLISH_LOCK = join(CACHE_DIR, 'profile-publish.lock');
const REL = 'assets/profile';

async function loadData(stage: string): Promise<ProfileData> {
  if (process.argv.includes('--offline')) {
    const data = JSON.parse(await readFile(CACHE, 'utf8'));
    if (!data.contributions) throw new Error('当前缓存缺少年度贡献日历。请先联网运行 npm run build 刷新数据。');
    return data;
  }
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN (or GH_TOKEN), or run with --offline after one live build.');
  const data = await fetchData(token, process.env.VIBE_USAGE_API_KEY);
  const snapshot = join(stage, 'data.json');
  await writeFile(snapshot, JSON.stringify(data, null, 2));
  await rename(snapshot, CACHE);
  return data;
}

type Renderer = (mode: Mode) => Promise<string>;

function picture(name: string, alt: string, width = '100%') {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${REL}/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${REL}/${name}-light.svg"><img alt="${esc(alt)}" src="${REL}/${name}-light.svg" width="${width}"></picture>`;
}

async function renderProfile(stage: string) {
  await fetchFonts();
  const data = await loadData(stage);
  const rows = projectRows(data);
  const charts = calendars(data);

  const images: Record<string, Renderer> = {
    hero: (m) => hero(m, data),
    'btn-projects': (m) => button(m, '查看作品', 'primary', true),
    'btn-contact': (m) => button(m, '联系我', 'ghost', false),
    stats: (m) => stats(m, data),
    'projects-head': (m) => projectsHead(m, rows.length),
    ...Object.fromEntries(rows.map((row, i) => [`project-${String(i + 1).padStart(2, '0')}`, (m: Mode) => projectRow(m, row)])),
    ...Object.fromEntries(charts.map(chart => [`${chart.name}-calendar`, (m: Mode) => renderCalendar(m, chart)])),
    contact: (m) => contact(m, data),
    tags: (m) => tags(m, data),
    ...Object.fromEntries(config.contact.links.map((l, i) => [`link-${i + 1}`, (m: Mode) => button(m, l.label, i ? 'ghost' : 'primary', !i)])),
  };

  const imagesDir = join(stage, 'profile');
  await mkdir(imagesDir);
  let total = 0;
  for (const [name, render] of Object.entries(images)) {
    for (const mode of MODES) {
      const file = join(imagesDir, `${name}-${mode}.svg`);
      const svg = await render(mode);
      await writeFile(file, svg);
      const size = Buffer.byteLength(svg);
      total += size;
      if (mode === 'dark') console.log(`${name.padEnd(14)} ${(size / 1024).toFixed(0).padStart(4)} KB`);
    }
  }
  console.log(`total (both themes) ${(total / 1024).toFixed(0)} KB`);

  const projectLinks = rows
    .map((row, i) => {
      const href = `https://github.com/${config.login}/${row.repo}`;
      const label = [row.zh, row.repo, row.desc, `★ ${row.stars}`].filter(Boolean).join(' · ');
      const image = picture(`project-${String(i + 1).padStart(2, '0')}`, label);
      return `<a href="${esc(href)}" title="${esc(label)}">${image}</a>`;
    })
    .join('\n');
  const contactLinks = config.contact.links.length
    ? `\n<p align="center">${config.contact.links.map((l, i) => `<a href="${esc(l.href)}">${picture(`link-${i + 1}`, l.label, '200')}</a>`).join('&nbsp;&nbsp;')}</p>\n`
    : '';

  const readme = `<!-- 本文件由 \`npm run build\` 自动生成。要改内容请编辑 profile.config.ts 或 src/ 下的模板，不要直接改这里。 -->
<div align="center">

${picture('hero', `${config.name} — ${config.role}`)}

<a href="#projects">${picture('btn-projects', '查看作品', '200')}</a>&nbsp;&nbsp;<a href="#contact">${picture('btn-contact', '联系我', '200')}</a>

${picture('stats', statsSummary(data))}

</div>

<a id="projects"></a>

${picture('projects-head', '我做的东西：项目清单')}
${projectLinks}

${charts.map(chart => picture(`${chart.name}-calendar`, calendarSummary(chart))).join('\n\n')}

<a id="contact"></a>

${picture('contact', config.contact.headline)}
${contactLinks}

${picture('tags', tagsSummary(data))}
`;
  await writeFile(join(stage, 'README.md'), readme);
  return `${rows.length} projects · data from ${data.generatedAt}`;
}

function publish(stage: string, previous: string) {
  try {
    mkdirSync(PUBLISH_LOCK);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new Error(`Another build is publishing. If it was interrupted, inspect ${PUBLISH_LOCK} and the profile-build-* workspaces before retrying.`);
    }
    throw error;
  }

  const images = join(stage, 'profile');
  let hadPrevious = false;
  try {
    try {
      renameSync(OUT, previous);
      hadPrevious = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    let imagesInstalled = false;
    try {
      renameSync(images, OUT);
      imagesInstalled = true;
      // The old README stays in place until this final, atomic file replacement.
      renameSync(join(stage, 'README.md'), join(ROOT, 'README.md'));
    } catch (error) {
      if (imagesInstalled) renameSync(OUT, images);
      if (hadPrevious) renameSync(previous, OUT);
      throw error;
    }
  } finally {
    rmdirSync(PUBLISH_LOCK);
  }
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });
  const stage = await mkdtemp(join(CACHE_DIR, 'profile-build-'));
  const previous = join(stage, 'previous-profile');
  let published = false;
  try {
    const summary = await renderProfile(stage);
    publish(stage, previous);
    published = true;
    console.log(`README.md written · ${summary}`);
  } finally {
    if (published || !existsSync(previous)) await rm(stage, { recursive: true, force: true });
    else console.error(`The previous profile was preserved at ${previous}.`);
  }
}

await main();
