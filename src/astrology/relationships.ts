import { house, relative } from './placements';
import type { Sky } from './sky';

const allies = [
  [1, 2, 4],
  [0, 3],
  [0, 1, 4],
  [0, 5],
  [0, 1, 2],
  [3, 6],
  [3, 5],
];
const rivals = [[5, 6], [], [3], [1], [3, 5], [0, 1], [0, 1, 2]];
export const natural = (i: number, j: number) => (allies[i].includes(j) ? 1 : rivals[i].includes(j) ? -1 : 0);
export function relationship(s: Sky, i: number, j: number) {
  const p = relative(s);
  const temporary = [2, 3, 4, 10, 11, 12].includes(house(p[j], p[i])) ? 1 : -1;
  const permanent = natural(i, j);
  return { temporary, permanent, compound: permanent + temporary };
}
export function maitri(a: number, b: number) {
  if (a === b) return 5;
  const x = natural(a, b),
    y = natural(b, a);
  if (x === y) return [0, 3, 5][x + 1];
  return x + y > 0 ? 4 : x + y === 0 ? 1 : 0.5;
}
