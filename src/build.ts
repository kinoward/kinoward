// Entry point: fetch data → render every section in both themes → write SVGs and README.md.
//   GITHUB_TOKEN=… node src/build.ts        live data (token needs only public read access)
//   node src/build.ts --offline               reuse .cache/data.json from the last live run
import { existsSync, mkdirSync, renameSync, rmdirSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import config, { profileAssets } from '../profile.config.ts';
import { fetchFonts } from '../scripts/fetch-fonts.ts';
import { fetchData, type ProfileData } from './data.ts';
import { countLabel, projectGroups, projectList, renderCounts } from './sections/projects.ts';
import { chartSummary, notes, renderActivity } from './sections/telemetry.ts';
import { labels, renderThanks, toolGrid, toolSprite } from './sections/thanks.ts';
import { esc } from './svg.ts';
import { MODES, PALETTES, type Mode } from './theme.ts';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'assets', 'profile');
const CACHE_DIR = join(ROOT, '.cache');
const CACHE = join(CACHE_DIR, 'data.json');
const PUBLISH_LOCK = join(CACHE_DIR, 'profile-publish.lock');

async function loadData(stage: string): Promise<ProfileData> {
  if (process.argv.includes('--offline')) {
    const data = JSON.parse(await readFile(CACHE, 'utf8'));
    if (data.contributions?.commits === undefined) throw new Error('旧版缓存缺少分类统计，请先联网运行 npm run build。');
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

function monogram(mode: Mode) {
  const p = PALETTES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="11" fill="${p.ink}"/>
  <path d="M11 10v28m1-13 15-15M14 23l12 14 11-11" fill="none" stroke="${p.background}" stroke-width="4.4" stroke-linejoin="round"/>
  <path d="M23 22l6 6 9-10" fill="none" stroke="${p.shine}" stroke-width="4.4"/>
</svg>\n`;
}

async function renderProfile(stage: string) {
  const data = await loadData(stage);
  await fetchFonts();
  const groups = projectGroups(data.repos);
  const imagesDir = join(stage, 'profile');
  await mkdir(imagesDir);

  // Generate only the variants actually referenced in the README.
  async function picture(name: string, alt: string, render: (mode: Mode, narrow: boolean) => string | Promise<string>,
                         attrs = 'width="100%"', responsive = false) {
    const sources: string[] = [];
    for (const narrow of responsive ? [true, false] : [false]) {
      for (const mode of MODES) {
        const file = `${name}${narrow ? '-mobile' : ''}-${mode}.svg`;
        await writeFile(join(imagesDir, file), await render(mode, narrow));
        const media = (narrow ? '(max-width: 680px) and ' : '') + `(prefers-color-scheme: ${mode})`;
        sources.push(`<source media="${media}" srcset="${profileAssets}/${file}">`);
      }
    }
    return `<picture>${sources.join('')}<img alt="${esc(alt)}" src="${profileAssets}/${name}-light.svg" ${attrs}></picture>`;
  }

  const mark = await picture('kino', '', monogram, 'width="28" height="28" align="absmiddle"');
  const activity = await picture('activity', chartSummary(data), (mode, narrow) => renderActivity(mode, data, narrow),
    data.tokenUsage ? 'width="100%"' : 'width="413"', true);
  const counts = await picture('counts', countLabel(groups), mode => renderCounts(mode, groups), 'align="right" width="150"');
  const thanks = [];
  for (const row of Object.keys(labels) as (keyof typeof labels)[]) {
    const art = await picture(row, labels[row], (mode, narrow) => renderThanks(row, mode, narrow), 'width="100%"', true);
    thanks.push(`<p align="center">${art}<br>${esc(config.thanks[row])}</p>`);
  }

  await writeFile(join(imagesDir, 'tools.svg'), toolSprite());

  const readme = `<!-- 本文件由 \`npm run build\` 自动生成。要改内容请编辑 profile.config.ts 或 src/ 下的模板，不要直接改这里。 -->
<h2>${mark} 你好，我是 ${esc(config.name)} 👋</h2>

${config.intro.join('\n\n')}

${activity}

${notes(data)}

<h2>${counts}我做的项目</h2>

${projectList(groups)}

<h2 align="center">特别鸣谢</h2>

${thanks.join('\n\n')}

---

${toolGrid()}
`;
  await writeFile(join(stage, 'README.md'), readme);
  return `${countLabel(groups)} · data from ${data.generatedAt}`;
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
