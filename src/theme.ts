export const MODES = ['dark', 'light'] as const;
export type Mode = typeof MODES[number];

export const PALETTES = {
  dark: {
    ink: '#f0f6fc', sub: '#a3afbe', line: '#30363d', surface: '#161b22',
    background: '#0d1117', green: '#50d681', blue: '#65baff', shine: '#159655',
  },
  light: {
    ink: '#1f2328', sub: '#59636e', line: '#d1d9e0', surface: '#f6f8fa',
    background: '#ffffff', green: '#1a944c', blue: '#0969da', shine: '#60d69b',
  },
};
