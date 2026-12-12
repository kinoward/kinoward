import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('privacy check reads the index, rejects private files and never logs matched values', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'profile-privacy-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env };
  for (const key of ['GIT_DIR', 'GIT_INDEX_FILE', 'GIT_WORK_TREE']) delete env[key];
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env });
  const check = () => spawnSync(process.execPath, [join(import.meta.dirname, 'check-privacy.mjs')], {
    cwd, env, encoding: 'utf8',
  });
  git('init', '--quiet');
  const write = (file: string, value: string) => writeFileSync(join(cwd, file), value);
  const value = 'synthetic_credential_for_testing';
  const unsafe = 'VIBE_USAGE_API_KEY=' + value;
  write('README.md', 'contact@example.com · custom-model · 🔒');
  write('.env.example', 'VIBE_USAGE_API_KEY=');
  git('add', '-f', '--', 'README.md', '.env.example');
  write('README.md', unsafe);
  const safe = check();
  assert.equal(safe.status, 0, safe.stderr);

  git('add', '--', 'README.md');
  write('README.md', 'clean working copy');
  mkdirSync(join(cwd, '.cache'));
  write('.cache/data.json', '{}');
  write('.env.local', '');
  write('export.json', JSON.stringify({ bucketStart: 'test' }));
  write('sample.txt', 'ghp_' + 'a'.repeat(36));
  write('link.txt', 'https://example.org/?jwt=' + value);
  git('add', '-f', '--', '.cache/data.json', '.env.local', 'export.json', 'sample.txt', 'link.txt');
  const blocked = check();
  assert.equal(blocked.status, 1, blocked.stderr);
  for (const path of ['README.md', '.cache/data.json', '.env.local', 'export.json', 'sample.txt', 'link.txt']) {
    assert(blocked.stderr.includes(path), path);
  }
  assert(!blocked.stderr.includes(value) && !blocked.stderr.includes('a'.repeat(36)));
  assert.equal(blocked.stdout, '');
});
