import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import config, { profileAssets } from '../profile.config.ts';
import { fetchData } from '../src/data.ts';
import { projectCount, projectGroups, projectList } from '../src/sections/projects.ts';
import { assistants, featured, models, tools } from '../src/icons.ts';
import { toolGrid, toolSprite } from '../src/sections/thanks.ts';
import { weeklyTotals, yearWindow } from '../src/year-window.ts';

test('every displayed project has one repository link and the heading matches the list', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const rows = [...readme.matchAll(/<li>(.*?)<\/li>/g)];
  const names = new Set<string>();
  for (const [, row] of rows) {
    const match = row.match(/^<a href="https:\/\/github\.com\/([^/]+)\/([^"]+)"><strong>([^<]+)<\/strong><\/a>/);
    assert(match, 'Expected a linked project');
    assert.equal(match[1], config.login);
    assert.equal(match[2], encodeURIComponent(match[3]));
    names.add(match[3].toLowerCase());
  }
  assert.equal(names.size, rows.length);
  assert(readme.includes(`<h2>我做的项目（${names.size}）</h2>`));
});

test('the catalog cannot add missing projects, empty groups or duplicates', () => {
  assert.deepEqual(projectGroups([]), []);
  const groups = projectGroups([{ name: 'listed', description: null }], [
    { title: 'empty', projects: [{ repo: 'missing', desc: 'hidden' }] },
    { title: '项目', projects: [{ repo: 'Listed', desc: 'linked' }, { repo: 'listed', desc: 'duplicate' }] },
  ]);
  assert.deepEqual(groups, [{ title: '项目', projects: [{ repo: 'listed', desc: 'linked' }] }]);
  assert.equal(projectCount(groups), 1);
});

test('new public repositories are escaped and use canonical names', () => {
  const groups = projectGroups([
    { name: 'new', description: '<img src="example"> & more' },
    { name: 'Example', description: 'external description' },
  ], [{ title: '项目', projects: [{ repo: 'example', desc: 'curated' }] }]);
  assert.equal(groups.at(-1)?.title, '其他项目');
  assert.equal(projectCount(groups), 2);
  const list = projectList(groups);
  assert.doesNotMatch(list, /<img|external description/);
  assert.match(list, /href="https:\/\/github\.com\/kinoward\/Example"/);
  assert.match(list, /&lt;img src=&quot;example&quot;&gt; &amp; more/);
});

test('only PUBLIC repositories contribute to the snapshot, including on split date ranges', async t => {
  const visible = { visibility: 'PUBLIC' };
  const page = (nodes: unknown[], hasNextPage = false) => ({ nodes, pageInfo: { hasNextPage } });
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async (_url: string, options: RequestInit) => {
    const { query, variables } = JSON.parse(String(options.body));
    if (query.includes('query Profile')) {
      assert.match(query, /privacy: PUBLIC/);
      const repo = { name: 'listed', description: null, stargazerCount: 2, isArchived: false };
      return Response.json({ data: { user: { followers: { totalCount: 3 }, repositories: page([
        { ...repo, ...visible }, { ...repo, name: 'unknown' }, { ...repo, ...visible, isArchived: true },
      ]) } } });
    }
    const event = { occurredAt: variables.from, commitCount: 4 };
    const groups = [visible, { visibility: 'INTERNAL' }, null].map(repository =>
      ({ repository, contributions: page([event]) }));
    return Response.json({ data: { user: { contributionsCollection: {
      commits: groups, pullRequests: groups, issues: groups, reviews: groups,
      repositories: page([{ ...event, repository: visible }, { ...event, repository: null }], ++requests === 1),
    } } } });
  });
  const result = await fetchData('test');
  assert.equal(requests, 3);
  assert.deepEqual(result.repos, [{ name: 'listed', description: null }]);
  assert.equal(result.stars, 4);
  const { days, ...totals } = result.contributions;
  assert.deepEqual(totals, { commits: 8, pullRequests: 2, issues: 2, reviews: 2, repositories: 2, total: 16 });
  assert.deepEqual(days.filter(day => day.count).map(day => day.count), [8, 8]);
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
