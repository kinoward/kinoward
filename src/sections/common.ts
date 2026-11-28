// Pieces shared by several sections: the section heading and the odometer-style rolling number.
import { measure, type Stack } from '../fonts.ts';
import { Doc, r } from '../svg.ts';
import type { Palette } from '../theme.ts';

export function heading(d: Doc, p: Palette, no: string, en: string, zh: string, tag: string): string {
  const zhW = measure(zh, 'zhMed', 30);
  return [
    d.text(`${no} — ${en.toUpperCase()}`, { x: 2, y: 22, size: 12, stack: 'caps', fill: p.sub, tracking: 2.6 }),
    d.text(zh, { x: 0, y: 64, size: 30, stack: 'zhMed', fill: p.ink }),
    d.text(tag.toUpperCase(), { x: r(zhW + 14), y: 64, size: 13, stack: 'caps', fill: p.sub, tracking: 4 }),
  ].join('\n');
}

export const ODOMETER_CSS = `
.od{transform:translateY(var(--to));animation:od 1.6s cubic-bezier(.2,.7,.1,1) both;animation-delay:var(--dl)}
@keyframes od{from{transform:translateY(0)}}
`;

/**
 * Renders `value` with each digit on a vertical 0–9 strip that rolls into place.
 * `clipId` must name a clipPath covering the row (one line height above the baseline).
 */
export function odometer(d: Doc, value: string, o: { x: number; y: number; size: number; stack: Stack; fill: string; anchor?: 'start' | 'middle' | 'end'; clipId: string; delay: number }): string {
  const lh = Math.round(o.size * 1.25);
  const width = measure(value, o.stack, o.size);
  let x = o.anchor === 'middle' ? o.x - width / 2 : o.anchor === 'end' ? o.x - width : o.x;
  const parts: string[] = [];
  let i = 0;
  for (const ch of value) {
    const w = measure(ch, o.stack, o.size);
    if (/\d/.test(ch)) {
      const digits = Array.from({ length: 10 }, (_, k) => d.text(String(k), { x, y: o.y + k * lh, size: o.size, stack: o.stack, fill: o.fill })).join('');
      parts.push(`<g class="od" style="--to:${-Number(ch) * lh}px;--dl:${r(o.delay + i * 0.08)}s">${digits}</g>`);
      i++;
    } else parts.push(d.text(ch, { x, y: o.y, size: o.size, stack: o.stack, fill: o.fill }));
    x += w;
  }
  return `<g clip-path="url(#${o.clipId})">${parts.join('')}</g>`;
}
