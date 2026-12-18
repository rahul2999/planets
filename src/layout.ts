import { locate, rising, sample, type Placement } from './chart';

// Separate fictional layouts for interface testing. These are not calculated Vargas.
// Each entry gives the label, rising sign and nine zero-based sign indices.
export const divisions = {
  D1: ['Rashi', rising, sample.map(body => body.index)],
  D9: ['Navamsha', 5, [3, 8, 8, 9, 6, 5, 10, 1, 7]],
  D10: ['Dashamsha', 3, [6, 0, 2, 9, 4, 7, 1, 5, 11]],
  D2: ['Hora', 4, [4, 3, 4, 3, 4, 3, 3, 4, 3]],
  D3: ['Drekkana', 5, [8, 3, 2, 5, 4, 3, 10, 5, 11]],
  D4: ['Chaturthamsha', 7, [7, 5, 5, 8, 2, 6, 10, 7, 1]],
  D7: ['Saptamsha', 10, [6, 9, 4, 11, 1, 0, 8, 10, 4]],
  D12: ['Dwadashamsha', 2, [8, 6, 5, 5, 4, 6, 0, 7, 1]],
  D16: ['Shodashamsha', 6, [10, 2, 0, 4, 3, 6, 9, 1, 7]],
  D20: ['Vimshamsha', 9, [3, 0, 10, 6, 2, 4, 9, 11, 5]],
  D24: ['Chaturvimshamsha', 7, [1, 5, 10, 6, 4, 9, 7, 8, 2]],
  D27: ['Saptavimshamsha', 0, [11, 0, 8, 3, 7, 4, 6, 5, 11]],
  D30: ['Trimshamsha', 9, [6, 2, 11, 1, 3, 8, 10, 9, 3]],
  D40: ['Khavedamsha', 8, [8, 3, 5, 0, 6, 1, 10, 2, 8]],
  D45: ['Akshavedamsha', 11, [11, 0, 3, 7, 2, 9, 4, 5, 11]],
  D60: ['Shashtiamsha', 4, [2, 4, 3, 8, 9, 10, 6, 7, 1]],
  Sun: ['Surya', sample[0].index, sample.map(body => body.index)],
  Moon: ['Chandra', sample[1].index, sample.map(body => body.index)],
} as const;

export type Division = keyof typeof divisions;
export const options = Object.keys(divisions) as Division[];
export const styles = ['North Indian', 'South Indian', 'East Indian', 'Wheel', 'Table'] as const;
export type Style = typeof styles[number];
export interface View {
  division: Division;
  style: Style;
  symbols: boolean;
  collapsed: boolean;
}

export function view(division: Division): View {
  return { division, style: 'North Indian', symbols: false, collapsed: false };
}

export function placements(id: Division): Placement[] {
  const [, ascendant, indices] = divisions[id];
  if (id === 'D1') return sample;
  return sample.map((body, i) => {
    // Space invented placements evenly inside each sign to keep the markers legible.
    const same = sample.map((_, index) => index).filter(index => indices[index] === indices[i]);
    const minutes = id === 'Moon' || id === 'Sun' ? Math.round(body.angle * 60) + rising * 1800 :
      indices[i] * 1800 + Math.round(1800 * (same.indexOf(i) + 1) / (same.length + 1));
    return { ...body, ...locate(minutes, ascendant) };
  });
}

export const presets: Record<string, Division[]> = {
  Essentials: ['D1', 'D9'],
  Career: ['D1', 'D10', 'D9'],
  Timing: ['D1', 'Moon'],
  'Detailed study': ['D1', 'D9', 'D2', 'D3', 'D7', 'D10', 'D12'],
};

export function reorder<T>(items: T[], from: number, to: number) {
  if (from === to || Math.min(from, to) < 0 || Math.max(from, to) >= items.length) return items;
  const result = items.slice();
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

export interface SavedLayout {
  name: string;
  charts: View[];
  columns: boolean;
}

export interface Preferences {
  layouts: SavedLayout[];
  current: SavedLayout;
  defaultName: string;
}

export function preset(name: string): SavedLayout {
  return { name, charts: presets[name].map(view), columns: false };
}

export function initial(): Preferences {
  return { layouts: [], current: preset('Essentials'), defaultName: 'Essentials' };
}

export function isLayout(value: SavedLayout) {
  return value && typeof value.name === 'string' && typeof value.columns === 'boolean' &&
    Array.isArray(value.charts) && value.charts.length > 0 && value.charts.length <= options.length &&
    value.charts.every(c => c && options.includes(c.division) && styles.includes(c.style) &&
      typeof c.symbols === 'boolean' && typeof c.collapsed === 'boolean') &&
    new Set(value.charts.map(c => c.division)).size === value.charts.length;
}
