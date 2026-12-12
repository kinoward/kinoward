import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import config, { profileAssets } from '../profile.config.ts';
import { esc } from '../src/svg.ts';
import { projectCounts, projectGroups, projectList } from '../src/sections/projects.ts';
import { assistants, featured, models, tools } from '../src/icons.ts';
import { toolGrid, toolSprite } from '../src/sections/thanks.ts';
import { weeklyTotals, yearWindow } from '../src/year-window.ts';

test('published private projects keep their approved titles and summaries without links', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const locked = config.groups.flatMap(g => g.projects).filter(p => p.private);
  const links = new Set([...readme.matchAll(/https?:\/\/(?:github\.com|raw\.githubusercontent\.com)\/([^/?#\s"]+\/[^/?#\s"]+)/gi)]
    .map(([, path]) => path.toLowerCase().replace(/\.git$/, '')));
  assert.equal(readme.match(/🔒/gu)?.length ?? 0, locked.length);
  for (const { repo, desc } of locked) {
    const row = '<li><strong>' + esc(repo) + '</strong> 🔒' + (desc ? ' — ' + esc(desc) : '') + '</li>';
    assert(readme.includes(row), 'A curated private summary is missing or has changed');
    assert(!links.has((config.login + '/' + encodeURIComponent(repo)).toLowerCase()), 'A private project is linked');
  }
});

test('only the curated private entry stays visible when a public repo disappears', () => {
  const groups = projectGroups([{ name: 'listed', description: null }], [{
    title: '项目',
    projects: [
      { repo: 'missing', desc: 'hidden' },
      { repo: 'approved', desc: 'locked', private: true },
      { repo: 'listed', desc: 'linked' },
    ],
  }]);
  assert.deepEqual(projectCounts(groups), { open: 1, locked: 1 });
  const list = projectList(groups);
  assert.doesNotMatch(list, /missing|hidden/);
  assert.match(list, /<li><strong>approved<\/strong> 🔒 — locked<\/li>/);
  assert.match(list, /href="https:\/\/github.com\/kinoward\/listed"/);
  assert.equal(list.match(/href=/g)?.length, 1);
});

test('new public repos are escaped, and a locked title cannot acquire a link automatically', () => {
  const groups = projectGroups([
    { name: 'new', description: '<img src="example"> & more' },
    { name: 'Example', description: 'external description' },
  ], [{ title: '项目', projects: [{ repo: 'example', desc: 'curated', private: true }] }]);
  assert.equal(groups.at(-1)?.title, '其他项目');
  assert.deepEqual(projectCounts(groups), { open: 1, locked: 1 });
  const list = projectList(groups);
  assert.doesNotMatch(list, /<img|external description|href="[^"]+\/example"/i);
  assert.match(list, /&lt;img src=&quot;example&quot;&gt; &amp; more/);
});

test('weekly totals preserve partial Sunday-to-Saturday weeks and leap days', () => {
  for (let day = 1; day <= 7; day++) {
    const { dates } = yearWindow(`2024-03-0${day}T12:00:00Z`);
    const weeks = weeklyTotals(dates.map(date => ({ date, count: 1 })));
    assert.equal(dates.length, 365);
    assert(dates.includes('2024-02-29'));
    assert.equal(weeks.length, 53);
    assert.equal(weeks[0], 7 - new Date(dates[0]).getUTCDay());
    assert.equal(weeks.at(-1), 1 + new Date(dates.at(-1)!).getUTCDay());
    assert.equal(weeks.reduce((a, b) => a + b), 365);
  }
});

test('tool icons share one SVG with a distinct view and title for each icon', () => {
  const sprite = toolSprite();
  const images = [...toolGrid().matchAll(/<img src="([^"]+)" alt="([^"]+)" title="([^"]+)" width="48">/g)];
  const views = [...sprite.matchAll(/<view id="([^"]+)" viewBox="([^"]+)"\/>/g)];
  assert.deepEqual(images.map(([, src, alt, title]) => [src, alt, title]),
    tools.map(([id, name]) => [`${profileAssets}/tools.svg#${id}`, name, name]));
  assert.deepEqual(views.map(view => view[1]), tools.map(([id]) => id));
  assert.equal(new Set(views.map(view => view[2])).size, tools.length);
  const ids = [...sprite.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.doesNotMatch(sprite, /<script|<foreignObject|<image\b|data:image|href="(?!#)/i);
});

test('every acknowledgment icon is a standalone vector with no raster content', () => {
  for (const [id] of [featured, ...assistants, ...models, ...tools]) {
    const svg = readFileSync(new URL('../assets/icons/' + id + '.svg', import.meta.url), 'utf8');
    assert.match(svg, /^<svg\b[^>]*viewBox="0 0 128 128"/, id);
    assert.doesNotMatch(svg, /<image\b|<feImage\b|data:image|<foreignObject|<script|href="(?!#)/i, id);
  }
});

test('README images use direct main URLs for every generated SVG variant', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const files = readdirSync(new URL('../assets/profile/', import.meta.url)).filter(name => name.endsWith('.svg'));
  const urls = [...readme.matchAll(/<[^>]+? (?:src|srcset)="([^"]+)"/g)].map(match => match[1].split('#')[0]);
  assert.deepEqual(new Set(urls), new Set(files.map(name =>
    `https://raw.githubusercontent.com/kinoward/kinoward/main/assets/profile/${name}`
  )));
  assert(readme.includes(toolGrid()));
});
