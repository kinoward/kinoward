// Measure text with the same two Noto Sans SC faces embedded in the charts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import subsetFont from 'subset-font';
import { FONT_DIR } from '../scripts/fetch-fonts.ts';

const FILES = {
  zh: 'NotoSansSC-Regular.otf',
  zhMed: 'NotoSansSC-Medium.otf',
};

export type Stack = keyof typeof FILES;

const cache = new Map<Stack, { buffer: Buffer; kit: any }>();
function font(key: Stack) {
  let f = cache.get(key);
  if (!f) {
    const buffer = readFileSync(join(FONT_DIR, FILES[key]));
    f = { buffer, kit: fontkit.create(buffer) };
    cache.set(key, f);
  }
  return f;
}

export function measure(text: string, stack: Stack, size: number): number {
  const { kit } = font(stack);
  let width = 0;
  for (const ch of text) width += kit.glyphForCodePoint(ch.codePointAt(0)!).advanceWidth;
  return width * size / kit.unitsPerEm;
}

export class FontSet {
  private used = new Map<Stack, Set<string>>();

  add(text: string, stack: Stack) {
    const chars = this.used.get(stack) ?? new Set(' ');
    for (const ch of text) chars.add(ch);
    this.used.set(stack, chars);
  }

  async css(): Promise<string> {
    const rules: string[] = [];
    for (const [key, chars] of this.used) {
      // Keep only kerning and standard ligatures for the horizontal labels.
      const woff2 = await subsetFont(font(key).buffer, [...chars].join(''), {
        targetFormat: 'woff2',
        keepFeatures: ['kern', 'liga'],
        noHinting: true,
      });
      rules.push(`@font-face{font-family:${key};src:url(data:font/woff2;base64,${woff2.toString('base64')}) format("woff2")}`);
    }
    return rules.join('\n');
  }
}
