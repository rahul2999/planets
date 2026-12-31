import { house, relative, signOf } from './analysis';
import { signs } from './chart';
import { lords, mansion, norm, planets, stars, type Sky } from './sky';

export const karakaRoles = [
  ['AK', 'Atma', 'Self'],
  ['AmK', 'Amatya', 'Work'],
  ['BK', 'Bhratri', 'Siblings'],
  ['MK', 'Matri', 'Mother'],
  ['PiK', 'Pitri', 'Father'],
  ['PK', 'Putra', 'Children'],
  ['GK', 'Gnati', 'Kin'],
  ['DK', 'Dara', 'Partner'],
];

export function karakas(data: Sky, eight = false) {
  const scheme = eight ? karakaRoles : karakaRoles.filter(([code]) => code !== 'PiK');
  const rows = data.longitudes
    .slice(0, scheme.length)
    .map((value, i) => ({
      i,
      planet: planets[i],
      arc: i === 7 ? 30 - (value % 30) : value % 30,
    }))
    .sort((a, b) => b.arc - a.arc);
  return rows.map((row, rank) => {
    const [code, name, meaning] = scheme[rank];
    const tied = rows.some((other) => other !== row && other.arc === row.arc);
    return { ...row, name, code, tied, meaning: !eight && code === 'MK' ? 'Parents' : meaning };
  });
}

export function projection(source: number, via: number) {
  const projected = (2 * via - source + 12) % 12;
  const adjusted = (projected - source) % 6 === 0;
  return { index: (projected + (adjusted ? 9 : 0)) % 12, adjusted };
}

export const rulerModes = ['Standard', 'Co-rulers', 'Extended'] as const;
export type RulerMode = (typeof rulerModes)[number];

function padaLord(source: number, mode: RulerMode) {
  if (mode !== 'Standard') {
    if (source === 7) return 8;
    if (source === 10) return 7;
  }
  if (mode === 'Extended') {
    if (source === 1) return 1;
    if (source === 5) return 7;
    if (source === 11) return 8;
  }
  return lords[source];
}

export function arudhas(data: Sky, mode: RulerMode = 'Standard') {
  const first = signOf(data.asc);
  const p = relative(data);
  return signs.map((_, i) => {
    const source = (first + i) % 12;
    const lord = padaLord(source, mode);
    const { index, adjusted } = projection(source, p[lord]);
    return {
      code: i === 0 ? 'AL' : i === 11 ? 'UL' : 'A' + (i + 1),
      source,
      lord,
      index,
      adjusted,
      house: house(index, first),
    };
  });
}

export function signAspects(from: number) {
  return signs.filter((_, to) => {
    if (from === to) return false;
    if (from % 3 === 2) return to % 3 === 2;
    const adjacent = [1, 11].includes((to + 12 - from) % 12);
    return !adjacent && (from % 3) + (to % 3) === 1;
  });
}

export const taras = [
  'Janma',
  'Sampat',
  'Vipat',
  'Kshema',
  'Pratyak',
  'Sadhana',
  'Naidhana',
  'Mitra',
  'Parama Mitra',
];

export function taraBala(natalMoon: number, currentMoon: number) {
  const birth = mansion(natalMoon).index;
  const current = mansion(currentMoon).index;
  const distance = (current + 27 - birth) % 27;
  return { name: taras[distance % 9], count: distance + 1, index: distance % 9 };
}

export function navatara(moon: number) {
  const start = mansion(moon).index;
  return taras.map((name, i) => ({
    name,
    group: [0, 9, 18].map((n) => stars[(start + i + n) % 27]),
  }));
}

// Assign by distance from the Moon, including the birth star as number 1.
export function occupiedTaras(data: Pick<Sky, 'longitudes' | 'asc'>) {
  const moon = data.longitudes[1];
  const placements = [...data.longitudes, data.asc].map((longitude, i) => ({
    name: planets[i] ?? 'Lagna',
    pada: mansion(longitude).pada,
    count: taraBala(moon, longitude).count,
  }));
  return navatara(moon).map((tara, i) => ({
    name: tara.name,
    stars: tara.group.map((name, j) => {
      const count = i + 1 + j * 9;
      return { name, count, occupants: placements.filter((item) => item.count === count) };
    }),
  }));
}

// Fraction remaining in the current angular subdivision.
export function remaining(sun: number, moon: number) {
  const left = (angle: number, count: number) => 100 * (1 - (((norm(angle) * count) / 360) % 1));
  return {
    Tithi: left(moon - sun, 30),
    Nakshatra: left(moon, 27),
    Yoga: left(moon + sun, 27),
    Karana: left(moon - sun, 60),
  };
}
