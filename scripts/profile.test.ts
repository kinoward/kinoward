import assert from 'node:assert/strict';
import { test } from 'node:test';
import { projectCount, projectGroups, projectList } from '../src/sections/projects.ts';
import { weeklyTotals, yearWindow } from '../src/year-window.ts';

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
