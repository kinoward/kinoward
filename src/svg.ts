import { readFileSync } from 'node:fs';
import { FontSet, type Stack } from './fonts.ts';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface TextOpts {
  x: number;
  y: number;
  size: number;
  stack: Stack;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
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
      `font-family="${o.stack}"`,
      `font-size="${o.size}"`,
      `fill="${o.fill}"`,
      o.anchor && o.anchor !== 'start' ? `text-anchor="${o.anchor}"` : '',
      o.bold ? 'font-weight="700"' : '',
    ].filter(Boolean);
    return `<text ${a.join(' ')}>${esc(content)}</text>`;
  }

  async render(body: string): Promise<string> {
    const fontCss = await this.fonts.css();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${esc(this.title)}">
<title>${esc(this.title)}</title>
<style>
${fontCss}
</style>
${body}
</svg>
`;
  }
}

export const r = (n: number) => Math.round(n * 100) / 100;

export function dataUri(path: string, mime: string): string {
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`;
}
