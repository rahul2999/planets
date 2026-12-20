import { lords, planets, type Sky } from '../sky';
import { house, signOf, relative, exalted } from '../placements';

export const classical = [0, 1, 2, 3, 4, 5, 6];
export const good = [3, 4, 5];
export const tough = [0, 2, 6];
export const angles = [1, 4, 7, 10];
export const trines = [1, 5, 9];
export const difficult = [6, 8, 12];
export const houses = Array.from({ length: 12 }, (_, i) => i + 1);
export const from = (h: number, n: number) => ((h + n - 2) % 12) + 1;
export const aspect = (i: number, distance: number) =>
  distance === 7 ||
  (i === 2 && [4, 8].includes(distance)) ||
  (i === 4 && [5, 9].includes(distance)) ||
  (i === 6 && [3, 10].includes(distance));

export function context(data: Sky, natal: Sky, burned: boolean[]) {
  const s = relative(data);
  const asc = signOf(data.asc);
  const h = s.map((v) => house(v, asc));
  const ruler = (n: number) => lords[(asc + n - 1) % 12];
  const strong = (i: number) => lords[s[i]] === i || s[i] === exalted[i];
  const sees = (i: number, target: number) => aspect(i, house(h[target], h[i]));
  const link = (a: number, b: number) => a !== b && (s[a] === s[b] || sees(a, b));
  const at = (n: number, pool = classical) => pool.filter((i) => h[i] === n);
  const influence = (n: number, pool: number[]) =>
    pool.filter((i) => h[i] === n || aspect(i, house(n, h[i])));
  const together = (...ids: number[]) => ids.every((i) => s[i] === s[ids[0]]);
  const angle = (i: number) => angles.includes(h[i]);
  const apex = (i: number) => angle(i) || trines.includes(h[i]);
  const occupied = new Set(classical.map((i) => h[i]));
  const pattern = (target: number[]) =>
    occupied.size === target.length && target.every((n) => occupied.has(n));
  return {
    data,
    natal,
    burned,
    s,
    h,
    asc,
    ruler,
    strong,
    sees,
    link,
    at,
    influence,
    together,
    angle,
    apex,
    occupied,
    pattern,
  };
}
export type Chart = ReturnType<typeof context>;
export type Check = (c: Chart) => number[] | false;
export type Definition = {
  name: string;
  group: string;
  rule: string;
  check: Check;
  benefit: string;
  challenge: string;
  source: string;
};
export function define(group: string, source: string) {
  return (name: string, rule: string, check: Check, benefit: string, challenge: string): Definition => ({
    group,
    source,
    name,
    rule,
    check,
    benefit,
    challenge,
  });
}
export const names = (list: number[]) => list.map((i) => planets[i]).join(' · ');
