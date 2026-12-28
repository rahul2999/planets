import { house, signOf } from './placements';
import { lords, type Sky } from './sky';

export function badhaka(s: Sky) {
  const origin = signOf(s.asc);
  const modality = ['movable', 'fixed', 'dual'][origin % 3];
  const target = [11, 9, 7][origin % 3];
  const sign = (origin + target - 1) % 12;
  const lord = lords[sign];
  return { origin, modality, target, sign, lord, occupied: house(signOf(s.longitudes[lord]), origin) };
}

// One entry per sign, Aries through Pisces. Lunar rows differ across traditions.
const mrityu = [
  [20, 9, 12, 6, 8, 24, 16, 17, 22, 2, 3, 23],
  [26, 12, 13, 25, 24, 11, 26, 14, 13, 25, 5, 12],
  [19, 28, 25, 23, 29, 28, 14, 21, 2, 15, 11, 6],
  [15, 14, 13, 12, 8, 18, 20, 10, 21, 22, 7, 5],
  [19, 29, 12, 27, 6, 4, 13, 10, 17, 11, 15, 28],
  [28, 15, 11, 17, 10, 13, 4, 6, 27, 12, 29, 19],
  [10, 4, 7, 9, 12, 16, 3, 18, 28, 14, 13, 15],
  [14, 13, 12, 11, 24, 23, 22, 21, 10, 20, 18, 8],
  [8, 18, 20, 10, 21, 22, 23, 24, 11, 12, 13, 14],
];
const lunar = {
  'Phala Deepika': mrityu[1],
  Saravali: [8, 9, 22, 12, 5, 1, 4, 23, 18, 20, 21, 10],
  'Jataka Parijata': [8, 25, 22, 22, 21, 1, 4, 23, 18, 20, 20, 10],
};
export const lunarPushkara = [21, 14, 18, 8, 19, 9, 24, 11, 23, 14, 19, 9];
const placement = { Start: 0, Middle: 0.5, End: 1 };
export type LunarTable = keyof typeof lunar;
export type Placement = keyof typeof placement;
export const lunarTables = Object.keys(lunar) as LunarTable[];
export const placements = Object.keys(placement) as Placement[];
export function interval(angle: number, degree: number, edge: Placement) {
  const start = degree - placement[edge];
  const within = angle % 30;
  return {
    start,
    end: start + 1,
    degree,
    distance: Math.abs(within - degree),
    inside: within >= start && within < start + 1,
  };
}
export function bhagas(s: Sky, table: LunarTable, edge: Placement) {
  return {
    planets: s.longitudes.map((v, i) => interval(v, (i === 1 ? lunar[table] : mrityu[i])[signOf(v)], edge)),
    moon: interval(s.longitudes[1], lunarPushkara[signOf(s.longitudes[1])], 'End'),
  };
}

// Index from zero across the 36 ten-degree sectors. Some images have several attributes.
const groups: Record<string, number[]> = {
  'Ayudha · weapon': [0, 2, 7, 8, 14, 16, 20, 24, 26],
  'Sarpa · serpent': [11, 21, 35],
  'Pakshi · bird': [3],
  'Chatushpada · quadruped': [1, 4, 12, 23],
  'Gridhra · vulture': [12, 19, 30],
  'Pasha · noose': [22],
  'Nigala · fetter': [27],
};
export function drekkanaNature(angle: number) {
  const part = Math.floor(angle / 10);
  const tags = Object.keys(groups).filter((k) => groups[k].includes(part));
  return { number: (part % 3) + 1, tags };
}
