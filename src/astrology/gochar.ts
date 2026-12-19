import { house, signOf, bindus } from './analysis';
import { latta, specialStars } from './points';
import { planets, mansion, stars, longitudeAt, type Sky } from './sky';
import { taraBala } from './indicators';
import { change } from './events';

const exempt: Record<number, number> = { 0: 6, 6: 0, 1: 3, 3: 1 };
const blocks: Record<number, number>[] = [
  { 3: 9, 6: 12, 10: 4, 11: 5 },
  { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 },
  { 3: 12, 6: 9, 11: 5 },
  { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 },
  { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 },
  { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 6, 12: 3 },
  { 3: 12, 6: 9, 11: 5 },
];
const aspects = [
  [14, 15],
  [14, 15],
  [1, 3, 7, 8, 15],
  [1, 15],
  [10, 15, 19],
  [1, 15],
  [3, 5, 15, 19],
];
const order = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Lagna'];
export function murthi(s: Sky, t: number, i: number) {
  const at = change(s, t, -1, i, signOf, 1);
  if (at === undefined) return '—';
  const h = house(signOf(longitudeAt(at, 1, s.settings)), signOf(s.longitudes[1]));
  return [1, 6, 11].includes(h)
    ? 'Gold'
    : [2, 5, 9].includes(h)
      ? 'Silver'
      : [3, 7, 10].includes(h)
        ? 'Copper'
        : 'Iron';
}
export function moving(s: Sky, t: Sky, matrix = bindus(s)) {
  const moon = s.longitudes[1],
    signs = t.longitudes.map(signOf),
    special = specialStars(moon);
  const relative = signs.map((x) => house(x, signOf(moon)));
  return t.longitudes.map((x, i) => {
    const star = mansion(x),
      lord = order[Math.floor((x % 30) / 3.75)];
    const points = matrix[signs[i]].points[i];
    const obstruct = blocks[i]?.[relative[i]];
    const blocked = relative.flatMap((h, j) =>
      h === obstruct && j !== i && j !== exempt[i] ? [planets[j]] : [],
    );
    const hits = aspects[i]?.map((k) => stars[(star.index + k - 1) % 27]) ?? [];
    const kick = latta(star.index, i);
    return {
      lagna: house(signs[i], signOf(s.asc)),
      moon: relative[i],
      tara: taraBala(moon, x),
      lord,
      bav: points?.length,
      sav: matrix[signs[i]].total,
      kak: points ? Number(points.includes(lord)) : undefined,
      blocked,
      obstruct,
      star: star.name,
      kick,
      hits,
      special: special.filter((v) => [star.name, kick, ...hits].includes(v)),
    };
  });
}
