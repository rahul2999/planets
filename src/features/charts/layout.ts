import { locate, rising, sample, type Placement } from '../../astrology/chart';

import { divisions, options, type Division } from '../../astrology/divisions';
export { divisions, options, type Division };

export const title = (id: Division) => id + ' · ' + divisions[id][0];

export const styles = [
  'North Indian',
  'South Indian',
  'South Indian · Irregular',
  'East Indian',
  'Wheel',
  'Table',
] as const;
export type Style = (typeof styles)[number];
export interface View {
  division: Division;
  style: Style;
  symbols: boolean;
  lines?: boolean;
  degrees?: boolean;
  names?: boolean;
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
    const same = sample.map((_, index) => index).filter((index) => indices[index] === indices[i]);
    const minutes =
      id === 'Moon' || id === 'Sun'
        ? Math.round(body.angle * 60) + rising * 1800
        : indices[i] * 1800 + Math.round((1800 * (same.indexOf(i) + 1)) / (same.length + 1));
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

export const panels = ['Positions', 'Birth Panchang', 'Dashas', 'Transits', 'Strengths'] as const;
export type Panel = (typeof panels)[number];
export function layoutPanels(layout: SavedLayout): Panel[] {
  if (layout.panels) return layout.panels;
  if (layout.name === 'Career' || layout.name === 'Timing') return ['Dashas', 'Transits'];
  if (layout.name === 'Detailed study') return ['Strengths'];
  return ['Positions', 'Birth Panchang'];
}
export const pins = ['Current periods', 'Daily timings', 'Upcoming events', 'Chart shortcuts'] as const;
export type Pin = (typeof pins)[number];
export interface SavedLayout {
  pins?: Pin[];
  panels?: Panel[];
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
  return (
    value &&
    typeof value.name === 'string' &&
    typeof value.columns === 'boolean' &&
    (value.pins === undefined ||
      (Array.isArray(value.pins) &&
        new Set(value.pins).size === value.pins.length &&
        value.pins.every((p) => pins.includes(p)))) &&
    (value.panels === undefined ||
      (Array.isArray(value.panels) &&
        new Set(value.panels).size === value.panels.length &&
        value.panels.every((p) => panels.includes(p)))) &&
    Array.isArray(value.charts) &&
    value.charts.length > 0 &&
    value.charts.length <= options.length &&
    value.charts.every(
      (c) =>
        c &&
        options.includes(c.division) &&
        styles.includes(c.style) &&
        typeof c.symbols === 'boolean' &&
        [c.lines, c.degrees, c.names].every((flag) => flag === undefined || typeof flag === 'boolean') &&
        typeof c.collapsed === 'boolean',
    ) &&
    new Set(value.charts.map((c) => c.division)).size === value.charts.length
  );
}
