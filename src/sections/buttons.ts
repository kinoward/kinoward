// Standalone link buttons. Each is its own image so it can sit inside its own <a>.
import { measure } from '../fonts.ts';
import { Doc, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';

const W = 200;
const H = 46;

export async function button(mode: Mode, label: string, kind: 'primary' | 'ghost', arrow: boolean): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, H, label);
  const size = 15;
  const tw = measure(label, 'bodyMed', size) + (arrow ? 26 : 0);
  const x = (W - tw) / 2;
  const fg = kind === 'primary' ? p.btnFg : p.ink;
  const box =
    kind === 'primary'
      ? `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="4" fill="${p.btnBg}"/>`
      : `<rect x="1.75" y="1.75" width="${W - 3.5}" height="${H - 3.5}" rx="4" fill="none" stroke="${p.ink}" stroke-width="1.5"/>`;
  const body = `${box}
${d.text(label, { x: r(x), y: 29, size, stack: 'bodyMed', fill: fg })}
${arrow ? `<g class="nudge">${d.text('→', { x: r(x + tw - 16), y: 29, size: 16, stack: 'body', fill: fg })}</g>` : ''}`;
  const css = `.nudge{animation:nudge 1.4s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(4px)}}`;
  return d.render(css, body);
}
