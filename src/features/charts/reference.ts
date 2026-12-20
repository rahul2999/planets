import type { Placement } from '../../astrology/chart';
import { house } from '../../astrology/analysis';

export type Chart = { ascendant: number; bodies: Placement[] };
// Only house numbers and wheel angles follow a new first house. The original
// ascendant remains a fixed sign in every rendering of this division.
export type ChartView = Chart & { firstHouse?: number };
export function readFrom(original: Chart, sign: number): ChartView {
  if (sign === original.ascendant) return original;
  if (!Number.isInteger(sign) || sign < 0 || sign > 11) throw new RangeError('Invalid reference sign');
  return {
    ascendant: original.ascendant,
    firstHouse: sign,
    bodies: original.bodies.map((b) => ({
      ...b,
      house: house(b.index, sign),
      angle: b.angle + (original.ascendant - sign) * 30,
    })),
  };
}
// Three cells repeated in each quadrant of the square.
export function fieldPath(i: number, east: boolean, south: boolean, irregular: boolean) {
  const edge = irregular ? 110 : 100;
  const path = east
    ? ['M133 0H267V133H133Z', 'M0 0H133V133Z', 'M0 0V133H133Z']
    : south
      ? [
          'M' + edge + ' 0H200V' + edge + 'H' + edge + 'Z',
          'M200 0H' + (400 - edge) + 'V' + edge + 'H200Z',
          'M' + (400 - edge) + ' 0H400V' + edge + 'H' + (400 - edge) + 'Z',
        ]
      : ['M200 0L100 100L200 200L300 100Z', 'M0 0H200L100 100Z', 'M0 0V200L100 100Z'];
  return { d: path[i % 3], transform: 'rotate(' + Math.floor(i / 3) * (south ? 90 : -90) + ' 200 200)' };
}
