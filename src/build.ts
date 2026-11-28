// Entry point: fetch data → render every section in both themes → write SVGs and README.md.
//   GITHUB_TOKEN=… node src/build.ts        live data (token needs only public read access)
//   node src/build.ts --offline               reuse .cache/data.json from the last live run
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import config from '../profile.config.ts';
import { fetchFonts } from '../scripts/fetch-fonts.ts';
import { fetchData, type ProfileData } from './data.ts';
import { button } from './sections/buttons.ts';
import { contact } from './sections/contact.ts';
import { hero } from './sections/hero.ts';
import { projectRow, projectRows, projectsHead } from './sections/projects.ts';
import { rider } from './sections/rider.ts';
import { stats } from './sections/stats.ts';
import { telemetry } from './sections/telemetry.ts';
import { MODES, type Mode } from './theme.ts';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'assets', 'profile');
const CACHE = join(ROOT, '.cache', 'data.json');
const REL = 'assets/profile';

async function loadData(): Promise<ProfileData> {
  if (process.argv.includes('--offline')) return JSON.parse(await readFile(CACHE, 'utf8'));
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN (or GH_TOKEN), or run with --offline after one live build.');
  const data = await fetchData(token);
  await mkdir(join(ROOT, '.cache'), { recursive: true });
  await writeFile(CACHE, JSON.stringify(data, null, 2));
  return data;
}

type Renderer = (mode: Mode) => Promise<string>;

function picture(name: string, alt: string, width = '100%') {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${REL}/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${REL}/${name}-light.svg"><img alt="${alt}" src="${REL}/${name}-light.svg" width="${width}"></picture>`;
}

async function main() {
  await fetchFonts();
  const data = await loadData();
  const rows = projectRows(data);

  const images: Record<string, Renderer> = {
    hero: (m) => hero(m, data),
    'btn-projects': (m) => button(m, '查看作品', 'primary', true),
    'btn-contact': (m) => button(m, '联系我', 'ghost', false),
    stats: (m) => stats(m, data),
    rider: (m) => rider(m),
    'projects-head': (m) => projectsHead(m, data, rows.length),
    ...Object.fromEntries(rows.map((row, i) => [`project-${String(i + 1).padStart(2, '0')}`, (m: Mode) => projectRow(m, row, i)])),
    telemetry: (m) => telemetry(m, data),
    contact: (m) => contact(m, data),
    ...Object.fromEntries(config.contact.links.map((l, i) => [`link-${i + 1}`, (m: Mode) => button(m, l.label, i ? 'ghost' : 'primary', !i)])),
  };

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  let total = 0;
  for (const [name, render] of Object.entries(images)) {
    for (const mode of MODES) {
      const file = join(OUT, `${name}-${mode}.svg`);
      await writeFile(file, await render(mode));
      const size = (await stat(file)).size;
      total += size;
      if (mode === 'dark') console.log(`${name.padEnd(14)} ${(size / 1024).toFixed(0).padStart(4)} KB`);
    }
  }
  console.log(`total (both themes) ${(total / 1024).toFixed(0)} KB`);

  const projectLinks = rows
    .map((row, i) => `<a href="https://github.com/${config.login}/${row.repo}">${picture(`project-${String(i + 1).padStart(2, '0')}`, `${row.repo}：${row.desc}`)}</a>`)
    .join('\n');
  const contactLinks = config.contact.links.length
    ? `\n<p align="center">${config.contact.links.map((l, i) => `<a href="${l.href}">${picture(`link-${i + 1}`, l.label, '200')}</a>`).join('&nbsp;&nbsp;')}</p>\n`
    : '';

  const readme = `<!-- 本文件由 \`npm run build\` 自动生成。要改内容请编辑 profile.config.ts 或 src/ 下的模板，不要直接改这里。 -->
<div align="center">

${picture('hero', `${config.name} — ${config.role}`)}

<a href="#projects">${picture('btn-projects', '查看作品', '200')}</a>&nbsp;&nbsp;<a href="#contact">${picture('btn-contact', '联系我', '200')}</a>

${picture('stats', 'GitHub 数据')}

</div>

<a id="profile"></a>

${picture('rider', '人物设定：奇诺与赫尔墨斯')}

<a id="projects"></a>

${picture('projects-head', '我做的东西：项目清单')}
${projectLinks}

${picture('telemetry', '贡献与语言数据')}

<a id="contact"></a>

${picture('contact', config.contact.headline)}
${contactLinks}`;
  await writeFile(join(ROOT, 'README.md'), readme);
  console.log(`README.md written · ${rows.length} projects · data from ${data.generatedAt}`);
}

await main();
