import { starFraction, cycle, day, longitudeAt, difference, norm, planets, type Sky } from './sky';
import { years } from './timing';
import { points } from './points';
import { bisect } from './month';

export type Scheme = { order: number[]; weights: number[]; start: number; help: string; groups?: number[] };
const equal = (n: number, value: number) => Array(n).fill(value) as number[];
const sequence = (n: number, first = 1, step = 1) => Array.from({ length: n }, (_, i) => first + i * step);
const standard = sequence(8, 0);
export const schemes: Record<string, Scheme> = {
  Vimshottari: {
    order: cycle,
    weights: years,
    start: 0,
    help: 'General 120-year scheme. The usual seed is the Moon.',
  },
  Yogini: {
    order: [1, 0, 4, 2, 3, 6, 5, 7],
    weights: sequence(8),
    start: -3,
    help: 'Eight Yoginis from Mangala to Sankata. Add three to the star number and reduce by eight.',
  },
  Ashtottari: {
    order: [0, 1, 2, 3, 6, 4, 7, 5],
    weights: [6, 15, 8, 17, 10, 19, 12, 21],
    start: 5,
    groups: [4, 3, 4, 3, 4, 3, 4, 3],
    help: 'Rahu in an angle or trine from the ascendant lord, outside the ascendant. Uses 28 stars including Abhijit.',
  },
  Shodasottari: {
    order: [0, 2, 4, 6, 8, 1, 3, 5],
    weights: sequence(8, 11),
    start: 7,
    help: 'Sun Hora in the bright fortnight or Moon Hora in the dark fortnight.',
  },
  Dwadasottari: {
    order: [0, 4, 8, 3, 7, 2, 6, 1],
    weights: sequence(8, 7, 2),
    start: 26,
    help: 'Ascendant in a Venus Navamsha. Count backwards from Revati.',
  },
  Panchottari: {
    order: [0, 3, 6, 2, 5, 1, 4],
    weights: sequence(7, 12),
    start: 16,
    help: 'Cancer rising with Leo Navamsha.',
  },
  Sataabdika: {
    order: [0, 1, 5, 3, 4, 2, 6],
    weights: [5, 5, 10, 10, 20, 20, 30],
    start: 26,
    help: 'Ascendant in the same sign in D1 and D9.',
  },
  'Chaturaseeti sama': {
    order: standard.slice(0, 7),
    weights: equal(7, 12),
    start: 14,
    help: 'Tenth lord in the tenth house.',
  },
  'Dwisaptati sama': {
    order: standard,
    weights: equal(8, 9),
    start: 18,
    help: 'Ascendant lord in the seventh or seventh lord in the ascendant.',
  },
  Shashtihayani: {
    order: [4, 0, 2, 1, 3, 5, 6, 7],
    weights: [10, 10, 10, 6, 6, 6, 6, 6],
    start: 0,
    groups: [3, 4, 3, 4, 3, 4, 3, 4],
    help: 'Sun in the ascendant. Alternating groups of three and four stars include Abhijit.',
  },
  'Shattrimsa sama': {
    order: [1, 0, 4, 2, 3, 6, 5, 7],
    weights: sequence(8),
    start: 21,
    help: 'Sun Hora by day or Moon Hora by night.',
  },
};
export function seeds(s: Sky) {
  const p = points(s),
    moon = s.longitudes[1];
  const values: Record<string, number> = {
    Moon: moon,
    Lagna: s.asc,
    Kshema: norm(moon + 40),
    Utpanna: norm(moon + 160 / 3),
    Adhana: norm(moon + 240),
    ...Object.fromEntries(planets.map((name, i) => [name, s.longitudes[i]])),
  };
  for (const k of ['Mandi', 'Gulika', 'Trisphuta', 'Bhrigu Bindu', 'Pranapada Lagna'])
    if (p[k] !== undefined) values[k] = p[k];
  return values;
}
const cuts = Array.from({ length: 28 }, (_, i) => (i * 360) / 27);
cuts.splice(21, 1, 276 + 40 / 60, 280 + 53 / 60 + 20 / 3600);
export function opening(name: string, angle: number) {
  const { start, groups, order } = schemes[name];
  if (groups) {
    const i = cuts.findIndex((x) => x > angle) - 1;
    let k = (i + 28 - start) % 28;
    for (const [j, n] of groups.entries()) {
      if (k < n) return { index: j, used: (k + (angle - cuts[i]) / (cuts[i + 1] - cuts[i])) / n };
      k -= n;
    }
  }
  const star = starFraction(angle),
    i = Math.floor(star);
  const n = name === 'Dwadasottari' ? 26 - i : start < 0 ? i - start : (i + 27 - start) % 27;
  return { index: n % order.length, used: star % 1 };
}
export type Basis = 'Fixed days' | 'Solar angle' | '360 Tithis';
export function instantFor(s: Sky, span: number, basis: Basis, days: number) {
  if (basis === 'Fixed days' || span === 0) return s.at + span * day * days;
  const solar = basis === 'Solar angle';
  const estimate = s.at + span * day * (solar ? 365.25636 : 354.367);
  const radius = day * (solar ? 12 : 5);
  const phase = (t: number) =>
    solar ? longitudeAt(t, 0, s.settings) : longitudeAt(t, 1, s.settings) - longitudeAt(t, 0, s.settings);
  const target = phase(s.at) + span * (solar ? 360 : 4320);
  return bisect(estimate - radius, estimate + radius, (t) => difference(phase(t), target) >= 0);
}
export const levels = ['Mahadasha', 'Antardasha', 'Pratyantar', 'Sookshma', 'Prana', 'Deha'];
export interface Segment {
  first: number;
  last: number;
  index: number;
  lord: number;
}
export function periods(scheme: Scheme, parent: Pick<Segment, 'index' | 'first' | 'last'>) {
  const total = scheme.weights.reduce((a, b) => a + b, 0);
  let first = parent.first;
  return scheme.order.map((_, i) => {
    const index = (parent.index + i) % scheme.order.length;
    const last =
      i === scheme.order.length - 1
        ? parent.last
        : first + ((parent.last - parent.first) * scheme.weights[index]) / total;
    const r = { first, last, index, lord: scheme.order[index] };
    first = last;
    return r;
  });
}
export function schedule(name: string, angle: number, third: boolean) {
  const scheme = schemes[name],
    { index, used } = opening(name, angle);
  return cycleFrom(scheme, index, used, third);
}
export function cycleFrom(scheme: Scheme, index: number, used: number, third = false) {
  const n = third ? 3 : 1,
    total = scheme.weights.reduce((a, b) => a + b, 0);
  const first = (-used * scheme.weights[index]) / n;
  return {
    total,
    rows: Array.from({ length: n + 1 }, (_, i) =>
      periods(scheme, { index, first: first + (i * total) / n, last: first + ((i + 1) * total) / n }),
    )
      .flat()
      .filter((p) => p.first < total - 1e-9),
  };
}
