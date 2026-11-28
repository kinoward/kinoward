// Small SVG builder: text that registers its glyphs for subsetting, wrapping/truncation by real
// font metrics, and the document wrapper shared by every section.
import { readFileSync } from 'node:fs';
import { FontSet, family, measure, type Stack } from './fonts.ts';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface TextOpts {
  x: number;
  y: number;
  size: number;
  stack: Stack;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  tracking?: number; // px between characters
  cls?: string;
  style?: string;
  attrs?: string;
}

export class Doc {
  fonts = new FontSet();
  width: number;
  height: number;
  title: string;
  constructor(width: number, height: number, title: string) {
    this.width = width;
    this.height = height;
    this.title = title;
  }

  text(content: string, o: TextOpts): string {
    this.fonts.add(content, o.stack);
    const a = [
      `x="${r(o.x)}"`,
      `y="${r(o.y)}"`,
      `font-family="${family(o.stack)}"`,
      `font-size="${o.size}"`,
      `fill="${o.fill}"`,
      o.anchor && o.anchor !== 'start' ? `text-anchor="${o.anchor}"` : '',
      o.tracking ? `letter-spacing="${o.tracking}"` : '',
      o.cls ? `class="${o.cls}"` : '',
      o.style ? `style="${o.style}"` : '',
      o.attrs ?? '',
    ].filter(Boolean);
    return `<text ${a.join(' ')}>${esc(content)}</text>`;
  }

  async render(css: string, body: string): Promise<string> {
    const fontCss = await this.fonts.css();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${esc(this.title)}">
<title>${esc(this.title)}</title>
<style>
${fontCss}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
${body}
</svg>
`;
  }
}

export const r = (n: number) => Math.round(n * 100) / 100;

/** Truncates to `max` px, appending an ellipsis when cut. */
export function truncate(text: string, stack: Stack, size: number, max: number, tracking = 0): string {
  if (measure(text, stack, size, tracking) <= max) return text;
  const chars = [...text];
  while (chars.length && measure(chars.join('') + '…', stack, size, tracking) > max) chars.pop();
  return chars.join('').trimEnd() + '…';
}

/** Greedy wrap: CJK breaks anywhere, Latin words stay whole, no line starts with closing punctuation. */
export function wrap(text: string, stack: Stack, size: number, max: number): string[] {
  const tokens = text.match(/[A-Za-z0-9_.\-/@#+]+|\s+|./gu) ?? [];
  const lines: string[] = [];
  let line = '';
  for (const t of tokens) {
    const next = line + t;
    if (line && measure(next.trimEnd(), stack, size) > max && !/^[，。、；：！？）」』,.;:!?)\s]/u.test(t)) {
      lines.push(line.trimEnd());
      line = t.trimStart();
    } else line = next;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

export function dataUri(path: string, mime: string): string {
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`;
}

/** Deterministic PRNG so decorative randomness does not change the SVG between runs. */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shared animation keyframes. Base styles are always the final state, so reduced motion shows everything. */
export const BASE_CSS = `
.rise{animation:rise .9s cubic-bezier(.2,.7,.1,1) both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
.fade{animation:fade .8s ease both}
@keyframes fade{from{opacity:0}}
.blink{animation:blink 1.6s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.ring{animation:ring 1.6s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ring{from{transform:scale(1);opacity:.6}to{transform:scale(2.8);opacity:0}}
.nudge{animation:nudge 1.4s ease-in-out infinite}
@keyframes nudge{50%{transform:translateX(4px)}}
`;
