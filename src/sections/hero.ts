// Hero card: night sky / showroom scene, Kino riding (8-frame sprite), name, typed role and intro.
import { join } from 'node:path';
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, dataUri, r, rng, wrap } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { daysSince, shanghaiDate } from '../time.ts';

const W = 1000;
const H = 480;
const ROAD_Y = 410;
const SPRITE = join(import.meta.dirname, '..', '..', 'assets', 'kino', 'sprite-hero.png');
const FRAME_W = 880;
const FRAME_H = 597;
const FRAMES = 8;

export async function hero(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, H, `${config.name} — ${config.role}`);
  const rand = rng(7);

  const stars =
    mode === 'dark'
      ? Array.from({ length: 70 }, () => {
          const big = rand() < 0.12;
          return `<circle class="tw" cx="${r(rand() * W)}" cy="${r(rand() * 330)}" r="${big ? 1.3 : r(0.5 + rand() * 0.5)}" fill="${p.star}" opacity="${r(0.35 + rand() * 0.55)}" style="--t:${r(2 + rand() * 4)}s;--d:${r(-rand() * 5)}s"/>`;
        }).join('')
      : '';

  const ridge = 'M0,410 L0,372 L60,358 L110,366 L170,338 L220,352 L280,330 L330,346 L380,340 L440,360 L500,336 L560,348 L620,326 L680,346 L740,354 L800,340 L860,358 L920,346 L1000,372 L1000,410 Z';
  const dashes = Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100}" y="${ROAD_Y + 30}" width="46" height="2" fill="${p.dash}"/>`).join('');
  const seams = Array.from({ length: 6 }, (_, i) => `<rect x="${i * 222}" y="${ROAD_Y}" width="1.5" height="${H - ROAD_Y}" fill="${p.line}"/>`).join('');

  // Kino: sprite sheet inside a frame-sized viewport, stepped through 8 frames.
  const kw = 440;
  const kh = (kw * FRAME_H) / FRAME_W;
  const kx = 530;
  const ky = ROAD_Y + 37 - kh;
  const sprite = dataUri(SPRITE, 'image/png');
  const shadow =
    mode === 'light'
      ? `<ellipse cx="${kx + kw * 0.53}" cy="${ky + kh - 1}" rx="${kw * 0.42}" ry="7" fill="${p.shadow}" filter="url(#soft)"/>`
      : '';

  // Typed role: clip reveals one character per step; the caret follows.
  const role = config.role;
  const roleSize = 22;
  const roleY = 278;
  const cum = [0];
  for (const ch of role) cum.push(cum[cum.length - 1] + measure(ch, 'bodyMed', roleSize));
  const total = cum[cum.length - 1];
  const n = [...role].length;
  const typeKf = cum.map((w, i) => `${r((i / n) * 100)}%{transform:scaleX(${r(w / total)})}`).join('');
  const caretKf = cum.map((w, i) => `${r((i / n) * 100)}%{transform:translateX(${r(w)}px)}`).join('');

  const intro = wrap(config.intro, 'body', 15.5, 430);
  const eyebrow = `${config.status} · ${config.coords} · ${config.city}`;
  const updated = `UPDATED ${shanghaiDate(data.generatedAt)} · T+ ${daysSince(data.createdAt, data.generatedAt)}D`;

  const css = `${BASE_CSS}
.tw{animation:tw var(--t) ease-in-out infinite;animation-delay:var(--d)}
@keyframes tw{50%{opacity:.12}}
.breathe{animation:breathe 6s ease-in-out infinite}
@keyframes breathe{50%{opacity:.55}}
.mtn{animation:pan 70s linear infinite}
@keyframes pan{to{transform:translateX(-${W}px)}}
.dash{animation:dash .42s linear infinite}
@keyframes dash{to{transform:translateX(-100px)}}
.seam{animation:seam 1.3s linear infinite}
@keyframes seam{to{transform:translateX(-222px)}}
.spr{animation:spr .8s steps(${FRAMES}) infinite}
@keyframes spr{to{transform:translateX(-${FRAME_W * FRAMES}px)}}
.bob{animation:bob .3s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-1.5px)}}
.title{animation:track 1.6s cubic-bezier(.2,.7,.1,1) both}
@keyframes track{from{letter-spacing:46px;opacity:0}}
.type{transform-box:fill-box;transform-origin:0 50%;animation:type 1.5s steps(1,end) .9s both}
@keyframes type{${typeKf}}
.caret{transform:translateX(${r(total)}px);animation:caret 1.5s steps(1,end) .9s both,blink .9s steps(1) 2.4s infinite}
@keyframes caret{${caretKf}}
.glowk{filter:drop-shadow(0 0 16px rgba(150,185,255,.18))}
`;

  const body = `<defs>
<clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky1}"/><stop offset=".7" stop-color="${p.sky2}"/></linearGradient>
<radialGradient id="planet" cx=".5" cy="0" r=".6"><stop offset="0" stop-color="${p.glow}"/><stop offset=".22" stop-color="${p.sky2}"/></radialGradient>
<filter id="blur" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="roleclip"><rect class="type" x="48" y="${roleY - 26}" width="${r(total + 4)}" height="36"/></clipPath>
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${stars}
<ellipse class="breathe" cx="500" cy="1010" rx="1180" ry="660" fill="none" stroke="${p.glow}" stroke-width="22" filter="url(#blur)"/>
<ellipse cx="500" cy="1010" rx="1180" ry="660" fill="url(#planet)" stroke="${p.rim}" stroke-width="1.2"/>
<g class="mtn"><path d="${ridge}" fill="${p.mount}"/><path d="${ridge}" fill="${p.mount}" transform="translate(${W})"/></g>
<rect y="${ROAD_Y}" width="${W}" height="${H - ROAD_Y}" fill="${p.road}"/>
<rect y="${ROAD_Y}" width="${W}" height="1" fill="${p.roadEdge}"/>
<g class="seam">${seams}</g>
<g class="dash">${dashes}</g>
${shadow}
<g class="rise${mode === 'dark' ? ' glowk' : ''}" style="animation-delay:.3s"><g class="bob">
<svg x="${kx}" y="${r(ky)}" width="${kw}" height="${r(kh)}" viewBox="0 0 ${FRAME_W} ${FRAME_H}" overflow="hidden"><image class="spr" width="${FRAME_W * FRAMES}" height="${FRAME_H}" href="${sprite}"/></svg>
</g></g>
${d.text(config.name, { x: 44, y: 52, size: 15, stack: 'title', fill: p.ink, tracking: 6.3 })}
${d.text('GITHUB.COM/' + config.login.toUpperCase(), { x: 956, y: 52, size: 11.5, stack: 'caps', fill: p.sub, tracking: 2.4, anchor: 'end' })}
<g class="rise" style="animation-delay:.1s">
<circle cx="52" cy="${128 - 4.5}" r="3.6" fill="${p.green}"/><circle class="ring" cx="52" cy="${128 - 4.5}" r="3.6" fill="${p.green}"/>
${d.text(eyebrow, { x: 64, y: 128, size: 13, stack: 'caps', fill: p.sub, tracking: 2.2 })}
</g>
${d.text(config.name, { x: 44, y: 222, size: 96, stack: 'title', fill: p.ink, tracking: 5.8, cls: 'title' })}
<g clip-path="url(#roleclip)">${d.text(role, { x: 48, y: roleY, size: roleSize, stack: 'bodyMed', fill: p.ink })}</g>
<rect class="caret" x="50" y="${roleY - 19}" width="2" height="23" fill="${p.ink}"/>
<g class="rise" style="animation-delay:1s">${intro.map((line, i) => d.text(line, { x: 48, y: 318 + i * 26, size: 15.5, stack: 'body', fill: p.sub })).join('\n')}</g>
${d.text(updated, { x: 44, y: ROAD_Y + 52, size: 11, stack: 'mono', fill: p.sub, tracking: 1 })}
</g>`;

  return d.render(css, body);
}
