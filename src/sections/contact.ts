// Contact: headline, then mini Kino riding over a scrolling strip of real contribution cells,
// with "COMMS" messages cycling beside her, and the footer line.
import { join } from 'node:path';
import config from '../../profile.config.ts';
import type { ProfileData } from '../data.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, dataUri, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';

const W = 1000;
const H = 410;
const MINI = join(import.meta.dirname, '..', '..', 'assets', 'kino', 'sprite-mini.png');
const FRAME_W = 320;
const FRAME_H = 217;
const FRAMES = 8;

export async function contact(mode: Mode, data: ProfileData): Promise<string> {
  const p = PALETTES[mode];
  const d = new Doc(W, H, `${config.contact.headline}${config.contact.sub}`);

  // Road: the last 240 days of the calendar as a 4-row strip, repeated so it can scroll seamlessly.
  const strip = data.contributions.days.slice(-240);
  const cols = Math.ceil(strip.length / 4);
  const pitch = 10;
  const copyW = cols * pitch;
  const roadY = 312;
  const copy = strip.map((day, i) => `<rect x="${Math.floor(i / 4) * pitch}" y="${(i % 4) * pitch}" width="7" height="7" rx="1" fill="${p.heat[day.level]}"/>`).join('');
  const copies = Math.ceil((W * 2) / copyW) + 1;
  const road = Array.from({ length: copies }, (_, k) => `<use href="#rc" x="${k * copyW}"/>`).join('');

  const kw = 150;
  const kh = (kw * FRAME_H) / FRAME_W;
  const kx = 160;
  const ky = roadY - kh + 1;

  const comms = config.comms;
  const share = 100 / comms.length;
  const msgX = kx + kw + 26;
  const msgY = ky + kh * 0.45;
  const label = 'COMMS';
  const lw = measure(label, 'mono', 11.5);

  const css = `${BASE_CSS}
.road{animation:road ${r(copyW / 60)}s linear infinite}
@keyframes road{to{transform:translateX(-${copyW}px)}}
.spr{animation:spr .8s steps(${FRAMES}) infinite}
@keyframes spr{to{transform:translateX(-${FRAME_W * FRAMES}px)}}
.bob{animation:bob .3s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-1.2px)}}
.msg{animation:msg ${comms.length * 2.8}s ease infinite}
@keyframes msg{0%{opacity:0;transform:translateY(4px)}3%{opacity:1;transform:none}${r(share - 3)}%{opacity:1}${r(share)}%{opacity:0}100%{opacity:0}}
`;

  const body = `<defs><g id="rc">${copy}</g></defs>
${d.text('04 — CONTACT', { x: 2, y: 22, size: 12, stack: 'caps', fill: p.sub, tracking: 2.6 })}
<g class="rise" style="animation-delay:.1s">${d.text(config.contact.headline, { x: 0, y: 84, size: 38, stack: 'zhMed', fill: p.ink })}</g>
<g class="rise" style="animation-delay:.25s">${d.text(config.contact.sub, { x: 0, y: 130, size: 24, stack: 'body', fill: p.sub })}</g>
<rect y="170" width="${W}" height="1" fill="${p.line}"/>
<g transform="translate(0 ${roadY})"><g class="road">${road}</g></g>
<g class="bob"><svg x="${kx}" y="${r(ky)}" width="${kw}" height="${r(kh)}" viewBox="0 0 ${FRAME_W} ${FRAME_H}" overflow="hidden"><image class="spr" width="${FRAME_W * FRAMES}" height="${FRAME_H}" href="${dataUri(MINI, 'image/png')}"/></svg></g>
<rect x="${r(msgX - 12)}" y="${r(msgY - 17)}" width="1.5" height="24" fill="${p.ink}"/>
${d.text(label, { x: msgX, y: msgY, size: 11.5, stack: 'mono', fill: p.sub })}
${comms.map((m, i) => `<g class="msg" style="animation-delay:${r(i * 2.8)}s${i ? ';opacity:0' : ''}">${d.text(m, { x: r(msgX + lw + 10), y: msgY, size: 13, stack: 'mono', fill: p.ink })}</g>`).join('')}
<rect y="${H - 46}" width="${W}" height="1" fill="${p.line}"/>
${d.text(`${config.name} © ${new Date(data.generatedAt).getUTCFullYear()}`, { x: 2, y: H - 16, size: 11, stack: 'caps', fill: p.sub, tracking: 2.6 })}
${d.text(`GITHUB.COM/${config.login.toUpperCase()}`, { x: W, y: H - 16, size: 11, stack: 'caps', fill: p.sub, tracking: 2.6, anchor: 'end' })}`;
  return d.render(css, body);
}
