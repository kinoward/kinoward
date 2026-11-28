// Downloads the open-source (OFL) fonts the generator embeds into the SVGs.
// Files go to .cache/fonts and are reused when already present.
import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const FONT_DIR = join(import.meta.dirname, '..', '.cache', 'fonts');

export const FONT_SOURCES: Record<string, string> = {
  'NotoSansSC-Regular.otf': 'https://github.com/notofonts/noto-cjk/raw/main/Sans/SubsetOTF/SC/NotoSansSC-Regular.otf',
  'NotoSansSC-Medium.otf': 'https://github.com/notofonts/noto-cjk/raw/main/Sans/SubsetOTF/SC/NotoSansSC-Medium.otf',
  'Barlow-Medium.ttf': 'https://github.com/google/fonts/raw/main/ofl/barlow/Barlow-Medium.ttf',
  'BarlowCondensed-Medium.ttf': 'https://github.com/google/fonts/raw/main/ofl/barlowcondensed/BarlowCondensed-Medium.ttf',
  'BarlowCondensed-SemiBold.ttf': 'https://github.com/google/fonts/raw/main/ofl/barlowcondensed/BarlowCondensed-SemiBold.ttf',
  'JetBrainsMono-Regular.ttf': 'https://github.com/JetBrains/JetBrainsMono/raw/master/fonts/ttf/JetBrainsMono-Regular.ttf',
};

async function exists(path: string) {
  try {
    return (await stat(path)).size > 0;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

export async function fetchFonts() {
  await mkdir(FONT_DIR, { recursive: true });
  for (const [file, url] of Object.entries(FONT_SOURCES)) {
    const target = join(FONT_DIR, file);
    if (await exists(target)) continue;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Font download failed: ${url} → HTTP ${res.status}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    const staging = `${target}.${randomUUID()}.tmp`;
    try {
      await writeFile(staging, buffer);
      await rename(staging, target);
    } finally {
      await rm(staging, { force: true });
    }
    console.log(`fetched ${file}`);
  }
}

if (import.meta.main) await fetchFonts();
