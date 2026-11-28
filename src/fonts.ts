// Font handling: measures text with the real font metrics and embeds only the glyphs each SVG uses.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import subsetFont from 'subset-font';
import { FONT_DIR } from '../scripts/fetch-fonts.ts';

export type FontKey = 'cond' | 'condBold' | 'sans' | 'sc' | 'scMed' | 'mono';

const FILES: Record<FontKey, string> = {
  cond: 'BarlowCondensed-Medium.ttf',
  condBold: 'BarlowCondensed-SemiBold.ttf',
  sans: 'Barlow-Medium.ttf',
  sc: 'NotoSansSC-Regular.otf',
  scMed: 'NotoSansSC-Medium.otf',
  mono: 'JetBrainsMono-Regular.ttf',
};

const FAMILY: Record<FontKey, string> = {
  cond: 'kCond',
  condBold: 'kCondB',
  sans: 'kSans',
  sc: 'kSC',
  scMed: 'kSCM',
  mono: 'kMono',
};

// Named text stacks: the first font that has a glyph wins, the same rule the browser applies.
export const STACK = {
  title: ['condBold', 'scMed'],
  caps: ['cond', 'sc'],
  body: ['sans', 'sc'],
  bodyMed: ['sans', 'scMed'],
  zh: ['sc'],
  zhMed: ['scMed'],
  mono: ['mono', 'sc'],
  num: ['sans'],
} satisfies Record<string, FontKey[]>;
export type Stack = keyof typeof STACK;

type Font = { buffer: Buffer; kit: any };
const cache = new Map<FontKey, Font>();
function font(key: FontKey): Font {
  let f = cache.get(key);
  if (!f) {
    const buffer = readFileSync(join(FONT_DIR, FILES[key]));
    f = { buffer, kit: fontkit.create(buffer) };
    cache.set(key, f);
  }
  return f;
}

function pick(stack: Stack, cp: number): FontKey {
  const keys = STACK[stack] as FontKey[];
  return keys.find((k) => font(k).kit.hasGlyphForCodePoint(cp)) ?? keys[keys.length - 1];
}

export function family(stack: Stack): string {
  return (STACK[stack] as FontKey[]).map((k) => FAMILY[k]).join(', ');
}

/** Width in px of `text` at `size`, plus `tracking` px after every character. */
export function measure(text: string, stack: Stack, size: number, tracking = 0): number {
  let w = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const k = font(pick(stack, cp)).kit;
    w += (k.glyphForCodePoint(cp).advanceWidth / k.unitsPerEm) * size + tracking;
  }
  return w;
}

/** Collects the characters an SVG uses per font and produces subset @font-face rules. */
export class FontSet {
  private used = new Map<FontKey, Set<string>>();

  add(text: string, stack: Stack) {
    for (const ch of text) {
      const key = pick(stack, ch.codePointAt(0)!);
      if (!this.used.has(key)) this.used.set(key, new Set(' '));
      this.used.get(key)!.add(ch);
    }
  }

  async css(): Promise<string> {
    const rules: string[] = [];
    for (const [key, chars] of this.used) {
      const woff2 = await subsetFont(font(key).buffer, [...chars].join(''), { targetFormat: 'woff2' });
      rules.push(`@font-face{font-family:${FAMILY[key]};src:url(data:font/woff2;base64,${woff2.toString('base64')}) format("woff2")}`);
    }
    return rules.join('\n');
  }
}
