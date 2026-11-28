// Dark (SpaceX-like) and light (Tesla-like) palettes. Section SVGs are transparent so they sit on
// GitHub's own page background; only the hero card paints its own scene.
export type Mode = 'dark' | 'light';

export interface Palette {
  ink: string;
  sub: string;
  line: string;
  strong: string;
  green: string;
  btnBg: string;
  btnFg: string;
  sky1: string;
  sky2: string;
  glow: string;
  rim: string;
  mount: string;
  road: string;
  roadEdge: string;
  dash: string;
  star: string;
  heat: [string, string, string, string, string];
  shadow: string;
}

export const PALETTES: Record<Mode, Palette> = {
  dark: {
    ink: '#FFFFFF',
    sub: '#8B949E',
    line: 'rgba(255,255,255,0.14)',
    strong: 'rgba(255,255,255,0.85)',
    green: '#3BD16F',
    btnBg: '#FFFFFF',
    btnFg: '#000000',
    sky1: '#000000',
    sky2: '#05070C',
    glow: 'rgba(150,185,255,0.55)',
    rim: 'rgba(255,255,255,0.7)',
    mount: '#0B0D12',
    road: '#050506',
    roadEdge: 'rgba(255,255,255,0.28)',
    dash: 'rgba(255,255,255,0.55)',
    star: '#FFFFFF',
    heat: ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.24)', 'rgba(255,255,255,0.46)', 'rgba(255,255,255,0.72)', '#FFFFFF'],
    shadow: 'rgba(0,0,0,0)',
  },
  light: {
    ink: '#171A20',
    sub: '#5C5E62',
    line: 'rgba(23,26,32,0.12)',
    strong: 'rgba(23,26,32,0.85)',
    green: '#1F9D55',
    btnBg: '#171A20',
    btnFg: '#FFFFFF',
    sky1: '#F4F4F4',
    sky2: '#E6E7E9',
    glow: 'rgba(255,255,255,0.95)',
    rim: 'rgba(255,255,255,0.9)',
    mount: '#D7D9DC',
    road: '#CFD1D4',
    roadEdge: 'rgba(23,26,32,0.25)',
    dash: 'rgba(23,26,32,0.45)',
    star: '#171A20',
    heat: ['rgba(23,26,32,0.06)', 'rgba(23,26,32,0.2)', 'rgba(23,26,32,0.42)', 'rgba(23,26,32,0.68)', '#171A20'],
    shadow: 'rgba(0,0,0,0.28)',
  },
};

export const MODES: Mode[] = ['dark', 'light'];
