import { bindus, house, relative, signOf } from './analysis';
import type { Division } from './divisions';
import { houses } from './houses';
import { relationship } from './relationships';
import { lords, planets, type Sky } from './sky';
import { drishti, type shadbala } from './strength';
import { divide } from './varga';

type Scores = NonNullable<ReturnType<typeof shadbala>>;
export const weights = {
  D1: 3.5,
  D2: 1,
  D3: 1,
  D4: 0.5,
  D7: 0.5,
  D9: 3,
  D10: 0.5,
  D12: 0.5,
  D16: 2,
  D20: 0.5,
  D24: 0.5,
  D27: 0.5,
  D30: 1,
  D40: 0.5,
  D45: 0.5,
  D60: 4,
};
const bounds = [
  [6, 12, 20, 25],
  [8, 14, 22, 27],
  [6, 12, 17, 24],
  [7, 13, 19, 26],
  [6, 11, 18, 24],
  [7, 17, 21, 28],
  [6, 14, 21, 28],
  [7, 11, 19, 24],
  [12, 17, 21, 26],
  [7, 14, 22, 26],
  [7, 13, 20, 25],
  [12, 16, 19, 28],
];
const terms = [
  '45326',
  '53462',
  '34526',
  '25346',
  '45632',
  '35426',
  '63452',
  '25346',
  '45362',
  '34562',
  '35426',
  '54326',
];
export function age(angle: number) {
  const stage = Math.floor((angle % 30) / 6);
  return ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'][signOf(angle) % 2 ? 4 - stage : stage];
}
export function vimsopakaPoints(i: number, lord: number, relation: number) {
  return lord === i ? 20 : [5, 7, 10, 15, 18][2 + relation];
}
export function measures(s: Sky, r: Scores[number]) {
  const {
    i,
    daylight,
    parts: { Uchcha },
  } = r;
  const angle = s.longitudes[i],
    sign = signOf(angle),
    h = house(sign, signOf(s.asc));
  const vimshopaka = Object.entries(weights).reduce((acc, [id, w]) => {
    const lord = lords[signOf(divide(angle, id as Division))];
    const score = vimsopakaPoints(i, lord, relationship(s, i, lord).compound);
    return acc + (score * w) / 20;
  }, 0);
  const avastha = age(angle);
  const male = [0, 2, 4].includes(i);
  const harsha =
    5 *
    [
      h === [9, 3, 6, 1, 11, 5, 12][i],
      lords[sign] === i || sign === [0, 1, 9, 5, 3, 11, 6][i],
      male === [4, 5, 6, 10, 11, 12].includes(h),
      daylight === male,
    ].filter(Boolean).length;
  const hudda = Number(terms[sign][bounds[sign].filter((x) => angle % 30 >= x).length]);
  const decan = [2, 0, 5, 3, 1, 6, 4][Math.floor(angle / 10) % 7];
  const fraction = (lord: number) =>
    lord === i
      ? 1
      : [3, 5, 9, 11].includes(house(signOf(s.longitudes[lord]), sign))
        ? 0.75
        : [1, 4, 7, 10].includes(house(signOf(s.longitudes[lord]), sign))
          ? 0.25
          : 0.5;
  const pancha =
    (30 * fraction(lords[sign]) +
      Uchcha / 3 +
      15 * fraction(hudda) +
      10 * fraction(decan) +
      5 * fraction(lords[signOf(divide(angle, 'D9'))])) /
    4;
  return { vimshopaka, avastha, harsha, pancha, rashmi: ([10, 9, 5, 5, 7, 8, 5][i] * Uchcha) / 60 };
}

export function bhavaBala(s: Sky, rows: Scores) {
  const cusps = houses(s, 'Sripati');
  return cusps.map(({ center, number }) => {
    const sign = signOf(center),
      lord = lords[sign];
    const weak =
      [2, 5, 6, 10].includes(sign) || (sign === 8 && center % 30 < 15)
        ? 7
        : sign === 3 || sign === 7
          ? 1
          : sign === 11 || (sign === 9 && center % 30 >= 15)
            ? 10
            : 4;
    const n = Math.abs(number - weak);
    const dig = Math.min(n, 12 - n) * 10;
    const drik = drishti(s, center, true).reduce((a, b) => a + b);
    const time = (rows[0].daylight ? [2, 4, 5, 6, 7, 10] : [0, 1, 3, 8, 9]).includes(sign) ? 15 : 0;
    const strength = rows[lord].total;
    return { number, lord: planets[lord], strength, dig, drik, time, total: strength + dig + drik + time };
  });
}

export function reduceBindus(raw: number[], occupied: number[]) {
  const trine = raw.map((v, i) => v - Math.min(v, raw[(i + 4) % 12], raw[(i + 8) % 12]));
  const final = [...trine];
  for (const [a, b] of [
    [0, 7],
    [1, 6],
    [2, 5],
    [8, 11],
    [9, 10],
  ]) {
    const x = occupied.includes(a),
      y = occupied.includes(b);
    if (!final[a] || !final[b] || (x && y)) continue;
    if (!x && !y) {
      const v = final[a] === final[b] ? 0 : Math.min(final[a], final[b]);
      final[a] = v;
      final[b] = v;
    } else {
      const [empty, full] = x ? [b, a] : [a, b];
      final[empty] = final[empty] > final[full] ? final[full] : 0;
    }
  }
  const rashi = final.reduce((sum, v, i) => sum + v * [7, 10, 10, 7, 7, 7, 5, 7, 9, 7, 5, 8][i], 0);
  const graha = occupied.reduce((sum, sign, i) => sum + final[sign] * [5, 5, 8, 5, 10, 7, 5][i], 0);
  return { trine, final, rashi, graha, pinda: rashi + graha };
}
export function reductions(s: Sky) {
  const raw = bindus(s);
  const occupied = relative(s).slice(0, 7);
  return occupied.map((_, i) =>
    reduceBindus(
      raw.map((r) => r.points[i].length),
      occupied,
    ),
  );
}
