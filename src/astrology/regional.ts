import { type Window, nextChange } from './calendar';
import { intervals, cuts, lagnaPeriods, active } from './dayPlan';
import { luminaries, norm, planets, mansion, type Settings } from './sky';
import { signs } from './chart';
import type { Place } from '../locations/places';

const names = ['Uthi', 'Amirdha', 'Rogam', 'Laabam', 'Dhanam', 'Sugam', 'Soram', 'Visham'];
// Eight slots, indexed from Sunday. The night row follows the same sunrise weekday.
const order = [
  '01234567',
  '17234560',
  '23456071',
  '34567012',
  '45601723',
  '56071234',
  '60712345',
  '45670123',
  '56017234',
  '60712345',
  '01234567',
  '17234560',
  '23456071',
  '34560712',
];
export function gowri(hours: Window[]) {
  const weekday = planets.indexOf(hours[0]?.[0]);
  return intervals(hours, 8, (i) => names[Number(order[weekday + (i >= 8 ? 7 : 0)][i % 8])]);
}
export const favorable = (name: string) => ['Uthi', 'Amirdha', 'Laabam', 'Dhanam', 'Sugam'].includes(name);
const labels = ['Rahita', 'Mrityu', 'Agni', 'Rahita', 'Raja', 'Rahita', 'Chora', 'Rahita', 'Roga'];
export function panchaka(hours: Window[], site: Place, settings: Settings) {
  if (hours.length !== 24) return [];
  const start = hours[0][1],
    end = hours[23][2],
    weekday = planets.indexOf(hours[0][0]) + 1;
  const lagna = lagnaPeriods(start, end, site, settings);
  const boundaries = [...lagna];
  for (const key of ['Tithi', 'Nakshatra'] as const) {
    for (let ms = nextChange(start, key, settings); ms < end; ms = nextChange(ms + 1000, key, settings))
      boundaries.push([key, ms, end]);
  }
  const points = cuts(start, end, boundaries);
  return points.slice(1).map((to, i) => {
    const from = points[i],
      at = (from + to) / 2;
    const [sun, moon] = luminaries(at, settings);
    const values = [
      Math.floor(norm(moon - sun) / 12) + 1,
      weekday,
      mansion(moon).index + 1,
      signs.indexOf(active(lagna, at)[0]) + 1,
    ];
    const remainder = values.reduce((a, b) => a + b, 0) % 9;
    return { from, to, name: labels[remainder], reason: values.join(' + ') + ' → remainder ' + remainder };
  });
}
export const regionalModes = ['Off', 'Gowri', 'Panchaka Rahita', 'Both'] as const;
export type Regional = (typeof regionalModes)[number];
export function regionalSlots(hours: Window[], site: Place, settings: Settings, mode: Regional): Window[] {
  if (mode === 'Off') return [];
  const good = gowri(hours).filter(([name]) => favorable(name));
  if (mode === 'Gowri') return good;
  const clear: Window[] = panchaka(hours, site, settings)
    .filter((r) => r.name === 'Rahita')
    .map((r) => ['Rahita', r.from, r.to]);
  if (mode === 'Panchaka Rahita') return clear;
  return clear.flatMap(([, a, b]) =>
    good
      .filter(([, x, y]) => x < b && y > a)
      .map(([name, x, y]): Window => [name + ' · Rahita', Math.max(a, x), Math.min(b, y)]),
  );
}
