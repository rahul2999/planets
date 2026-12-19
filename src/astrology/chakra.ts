import { relative, signOf } from './analysis';
import { ring, star28 } from './points';
import { wrap } from './rasiStrength';
import { day, difference, longitudeAt, planets, sky, type Sky } from './sky';
import { bisect } from './month';
import { inRange } from './events';
export const patterns = ['Kalachakra', 'Kota', 'Surya Kalanala', 'Chandra Kalanala', 'Shoola'] as const;
export type Pattern = (typeof patterns)[number];
export function annual(s: Sky, year: number) {
  if (!Number.isInteger(year) || year < 1) return;
  if (year === 1) return s;
  const estimate = s.at + day * 365.25636 * (year - 1);
  if (!inRange(estimate)) return;
  const t = bisect(
    estimate - 4 * day,
    estimate + 4 * day,
    (ms) => difference(longitudeAt(ms, 0, s.settings), s.longitudes[0]) >= 0,
  );
  return inRange(t) ? sky(t, s.site, s.settings) : undefined;
}
export function tripataki(s: Sky, year: number) {
  return relative(s).map((sign, i) => {
    const cycle = i === 1 ? 9 : [2, 7, 8].includes(i) ? 6 : 4;
    const offset = ((year - 1) % cycle) * (i > 6 ? -1 : 1);
    return { sign: wrap(sign + offset), offset, cycle };
  });
}
export function circles(s: Sky) {
  return Array.from({ length: 12 }, (_, i) =>
    [s.asc, s.longitudes[1], s.longitudes[0]].map((x) => {
      const sign = wrap(signOf(x) + i);
      return { sign, bodies: planets.filter((_, j) => signOf(s.longitudes[j]) === sign) };
    }),
  );
}
export function seedOf(mode: Pattern, birth: Sky, current: Sky, yearly: boolean) {
  if (mode === 'Kalachakra' && yearly) return star28(current.asc);
  if (mode === 'Kota') return star28(birth.longitudes[1]);
  return star28(current.longitudes[mode === 'Chandra Kalanala' ? 1 : 0]);
}
export function section(mode: Pattern, i: number) {
  const n = i + 1,
    k = i % 7;
  if (mode === 'Kota') return ['Bahya', 'Prakaara', 'Madhya', 'Stambha', 'Madhya', 'Prakaara', 'Bahya'][k];
  if (mode === 'Kalachakra')
    return ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][2 * Math.floor(i / 7) + (k < 4 ? 0 : 1)];
  if (mode === 'Shoola') return [9, 15, 21].includes(n) ? 'Tip' : n < 7 || n > 23 ? 'Handle' : 'Arm';
  if (mode === 'Chandra Kalanala')
    return k === 0
      ? 'Central prong'
      : k === 1 || k === 6
        ? 'Side prong'
        : k === 3 || k === 4
          ? 'Inside'
          : 'Outside';
  if (n === 1 || n === 2 || n === 28) return 'Crown';
  if ([5, 6, 7, 23, 24, 25].includes(n)) return 'Horizontal';
  if ([9, 21].includes(n)) return 'Junction';
  return n >= 11 && n <= 19 ? 'Lower arc' : 'Diagonal';
}
export function cells(mode: Pattern, seed: number, s: Sky) {
  const positions = [s.asc, ...s.longitudes].map(star28);
  return ring.map((_, i) => {
    const index = (seed + i) % 28;
    return {
      name: ring[index],
      index,
      part: section(mode, i),
      bodies: ['Lagna', ...planets].filter((_, j) => positions[j] === index),
    };
  });
}
// Clockwise from Krittika at the upper right edge, with Abhijit between the two shortened stars.
export const bhadra = [
  ['ई', 23, 24, 25, 26, 27, 0, 1, 'अ'],
  [22, 'ऋ', 'ग', 'स', 'द', 'च', 'ल', 'उ', 2],
  [21, 'ख', 'ऐ', 'Aq', 'Pi', 'Ar', 'ऌ', 'अ', 3],
  [20, 'ज', 'Cp', 'अः', 'Rikta', 'ओ', 'Ta', 'व', 4],
  [19, 'भ', 'Sg', 'Jaya', 'Purna', 'Nanda', 'Ge', 'क', 5],
  [18, 'य', 'Sc', 'अं', 'Bhadra', 'औ', 'Cn', 'ह', 6],
  [17, 'न', 'ए', 'Li', 'Vi', 'Le', 'ॡ', 'ड', 7],
  [16, 'ॠ', 'त', 'र', 'प', 'ट', 'म', 'ऊ', 8],
  ['इ', 15, 14, 13, 12, 11, 10, 9, 'आ'],
];
export const groups = ['Nanda', 'Bhadra', 'Jaya', 'Rikta', 'Purna'];
export function align(a: number, b: number) {
  const x = Math.abs((a % 9) - (b % 9)),
    y = Math.abs(Math.floor(a / 9) - Math.floor(b / 9));
  return x === 0 || y === 0 || x === y;
}
