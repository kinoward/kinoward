// CI runs this module before installing dependencies. Keep imports dependency-free.
import { randomUUID } from 'node:crypto';
import { chmod, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fetchData, type ProfileData } from './data.ts';

export const CACHE_DIR = join(import.meta.dirname, '..', '.cache');
const CACHE = join(CACHE_DIR, 'data.json');

export async function prepareCache() {
  await mkdir(CACHE_DIR, { recursive: true, mode: 0o700 });
  await chmod(CACHE_DIR, 0o700);
}

export async function loadData(offline: boolean): Promise<ProfileData> {
  if (offline) {
    await chmod(CACHE, 0o600);
    const data = JSON.parse(await readFile(CACHE, 'utf8'));
    if (data.contributions?.commits === undefined) throw new Error('旧版缓存缺少分类统计，请先联网运行 npm run build。');
    return data;
  }
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN (or GH_TOKEN), or run with --offline after one live build.');
  const vibeKey = process.env.VIBE_USAGE_API_KEY;
  const data = await fetchData(token, vibeKey);
  const json = JSON.stringify(data, null, 2);
  if (json.includes(token) || (vibeKey && json.includes(vibeKey))) {
    throw new Error('Refusing to cache a credential returned in profile data.');
  }
  const snapshot = join(CACHE_DIR, `data-${randomUUID()}.tmp`);
  try {
    await writeFile(snapshot, json, { mode: 0o600, flag: 'wx' });
    await rename(snapshot, CACHE);
  } finally {
    await rm(snapshot, { force: true });
  }
  return data;
}

if (import.meta.main) {
  await prepareCache();
  await loadData(false);
}
