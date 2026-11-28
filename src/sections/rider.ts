// "人物设定" board: Kino still revealed by a scan wipe, part callouts drawn in, then the spec sheet.
import { join } from 'node:path';
import config from '../../profile.config.ts';
import { measure } from '../fonts.ts';
import { BASE_CSS, Doc, dataUri, r } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';
import { heading } from './common.ts';

const W = 1000;
const BOARD_Y = 96;
const BOARD_H = 470;
const SHEET_Y = 586;
const H = SHEET_Y + 124;
const STILL = join(import.meta.dirname, '..', '..', 'assets', 'kino', 'still.png');

// Callouts in board coordinates (image occupies x 250–750, y 60–399 of the board).
const CALLOUTS: { zh: string; en: string; side: 'l' | 'r'; y: number; path: string; dot: [number, number] }[] = [
  { zh: '旅行帽 + 护目镜', en: 'TRAPPER CAP · GOGGLES', side: 'l', y: 62, path: 'M215,57 H436 L456,96', dot: [456, 96] },
  { zh: '围巾', en: 'SCARF', side: 'l', y: 132, path: 'M215,127 H400 L423,134', dot: [423, 134] },
  { zh: '行李箱 + 睡袋', en: 'CARGO', side: 'l', y: 206, path: 'M215,201 H321', dot: [321, 201] },
  { zh: '长外套', en: 'LONG COAT', side: 'l', y: 282, path: 'M215,277 H340 L382,240', dot: [382, 240] },
  { zh: '前照灯 + 风挡', en: 'HEADLAMP · SCREEN', side: 'r', y: 142, path: 'M785,137 H700 L636,184', dot: [636, 184] },
  { zh: '油箱', en: 'FUEL TANK', side: 'r', y: 222, path: 'M785,217 H600 L560,222', dot: [560, 222] },
  { zh: 'V 型双缸发动机', en: 'V-TWIN ENGINE', side: 'r', y: 302, path: 'M785,297 H560 L511,286', dot: [511, 286] },
  { zh: '辐条轮', en: 'SPOKED WHEELS', side: 'r', y: 372, path: 'M785,367 H700', dot: [700, 367] },
];

export async function rider(mode: Mode): Promise<string> {
  const p = PALETTES[mode];
  const c = config.rider;
  const d = new Doc(W, H, '人物设定：奇诺与赫尔墨斯');

  const callouts = CALLOUTS.map((co, i) => {
    const x = co.side === 'l' ? 20 : 980;
    const anchor = co.side === 'l' ? 'start' : 'end';
    const delay = r(2 + i * 0.15);
    return `<g class="co" style="animation-delay:${delay}s">
${d.text(co.zh, { x, y: co.y, size: 19, stack: 'zhMed', fill: p.ink, anchor })}
${d.text(co.en, { x, y: co.y + 17, size: 11, stack: 'caps', fill: p.sub, tracking: 2, anchor })}
<path class="lead" pathLength="1" d="${co.path}" fill="none" stroke="${p.ink}" stroke-width="1" style="animation-delay:${delay}s"/>
<circle cx="${co.dot[0]}" cy="${co.dot[1]}" r="3" fill="${p.ink}"/>
</g>`;
  }).join('\n');

  const sheet = [
    ['代号 · DESIGNATION', c.designation],
    ['职业 · ROLE', c.role],
    ['坐骑 · VEHICLE', c.vehicle],
    ['随身 · PAYLOAD', c.payload],
    ['航向 · HEADING', ''],
    ['状态 · STATUS', ''],
  ];
  const colW = W / 3;
  const cells = sheet
    .map(([k, v], i) => {
      const x = 22 + (i % 3) * colW;
      const y = SHEET_Y + 30 + Math.floor(i / 3) * 56;
      let val = v ? d.text(v, { x, y: y + 22, size: 15.5, stack: 'body', fill: p.ink }) : '';
      if (k.startsWith('航向')) {
        const base = `${config.city} → `;
        const bw = measure(base, 'body', 15.5);
        val =
          d.text(base, { x, y: y + 22, size: 15.5, stack: 'body', fill: p.ink }) +
          c.headings.map((h, j) => `<g class="cyc" style="animation-delay:${r(j * 2.2)}s${j ? ';opacity:0' : ''}">${d.text(h, { x: r(x + bw), y: y + 22, size: 15.5, stack: 'body', fill: p.ink })}</g>`).join('');
      }
      if (k.startsWith('状态')) {
        val = `<circle cx="${x + 4}" cy="${y + 17}" r="3.6" fill="${p.green}"/><circle class="ring" cx="${x + 4}" cy="${y + 17}" r="3.6" fill="${p.green}"/>${d.text(config.status, { x: x + 14, y: y + 22, size: 15.5, stack: 'body', fill: p.ink })}`;
      }
      return `<g class="rise" style="animation-delay:${r(0.2 + i * 0.08)}s">${d.text(k, { x, y, size: 10.5, stack: 'caps', fill: p.sub, tracking: 2 })}${val}</g>`;
    })
    .join('\n');
  const cycle = c.headings.length * 2.2;
  const share = 100 / c.headings.length;

  const css = `${BASE_CSS}
.wipe{transform-box:fill-box;transform-origin:0 50%;animation:wipe 1.8s cubic-bezier(.6,0,.2,1) .3s both}
@keyframes wipe{from{transform:scaleX(0)}}
.bar{animation:bar 1.8s cubic-bezier(.6,0,.2,1) .3s both}
@keyframes bar{from{transform:translateX(0);opacity:1}95%{opacity:1}to{transform:translateX(500px);opacity:0}}
.scan{animation:scan 4.5s linear infinite}
@keyframes scan{from{transform:translateX(-80px)}to{transform:translateX(1000px)}}
.co{animation:fade .7s ease both}
.lead{stroke-dasharray:1 1;animation:draw .9s ease both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.cyc{animation:cyc ${cycle}s ease infinite}
@keyframes cyc{0%{opacity:0;transform:translateY(4px)}3%{opacity:1;transform:none}${r(share - 3)}%{opacity:1}${r(share)}%{opacity:0}100%{opacity:0}}
`;

  const grid = `<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse" x="0" y="${BOARD_Y}"><path d="M40,0 H0 V40" fill="none" stroke="${p.line}" stroke-width="1"/></pattern>`;
  const body = `<defs>${grid}
<clipPath id="board"><rect x="0" y="${BOARD_Y}" width="${W}" height="${BOARD_H}" rx="6"/></clipPath>
<clipPath id="reveal"><rect class="wipe" x="250" y="${BOARD_Y + 60}" width="500" height="339"/></clipPath>
<linearGradient id="scanG" x1="0" x2="1"><stop offset="0" stop-color="${p.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${p.ink}" stop-opacity=".08"/><stop offset="1" stop-color="${p.ink}" stop-opacity="0"/></linearGradient>
</defs>
${heading(d, p, '01', 'Profile', '人物设定', 'The Rider')}
<g clip-path="url(#board)">
<rect x="0" y="${BOARD_Y}" width="${W}" height="${BOARD_H}" fill="url(#grid)"/>
<rect class="scan" x="0" y="${BOARD_Y}" width="80" height="${BOARD_H}" fill="url(#scanG)"/>
</g>
<rect x=".5" y="${BOARD_Y + 0.5}" width="${W - 1}" height="${BOARD_H - 1}" rx="6" fill="none" stroke="${p.line}"/>
<path d="M10,${BOARD_Y + 28} V${BOARD_Y + 10} H28" fill="none" stroke="${p.ink}" stroke-width="1.5"/>
<path d="M972,${BOARD_Y + BOARD_H - 10} H990 V${BOARD_Y + BOARD_H - 28}" fill="none" stroke="${p.ink}" stroke-width="1.5"/>
<g clip-path="url(#reveal)"><image x="250" y="${BOARD_Y + 60}" width="500" height="339" href="${dataUri(STILL, 'image/png')}"/></g>
<rect class="bar" x="249" y="${BOARD_Y + 40}" width="2" height="380" fill="${p.ink}"/>
<g transform="translate(0 ${BOARD_Y})">
${callouts}
<g class="co" style="animation-delay:3.2s"><path class="lead" pathLength="1" d="M325,412 V430 M676,412 V430 M325,421 H676" fill="none" stroke="${p.ink}" stroke-width="1" style="animation-delay:3.2s"/>
${d.text('赫尔墨斯 · 会说话的摩托 · HERMES', { x: 500, y: 452, size: 11, stack: 'caps', fill: p.sub, tracking: 2.4, anchor: 'middle' })}</g>
</g>
${d.text(c.credit.toUpperCase(), { x: 16, y: BOARD_Y + BOARD_H - 12, size: 10.5, stack: 'caps', fill: p.sub, tracking: 2 })}
<rect x=".5" y="${SHEET_Y + 0.5}" width="${W - 1}" height="${H - SHEET_Y - 1}" rx="6" fill="none" stroke="${p.line}"/>
<rect x="18" y="${SHEET_Y + 62}" width="${W - 36}" height="1" fill="${p.line}"/>
${cells}`;
  return d.render(css, body);
}
