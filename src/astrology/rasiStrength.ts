import { dignity, relative } from './analysis';
import { signs } from './chart';
import { signAspects } from './indicators';
import { lords, type Sky } from './sky';
export const wrap = (n: number) => ((n % 12) + 12) % 12;
export const foot = (n: number) => (wrap(n) % 6 < 3 ? 1 : -1);
export const parity = (n: number) => (n % 2 === 0 ? 1 : -1);
export type Overrides = {
  scorpio?: number;
  aquarius?: number;
  opposites?: number[];
  signOrder?: number[];
  planetOrder?: number[];
};
function ranked(list: number[] | undefined, a: number, b: number) {
  if (!list) return;
  return list.find((i) => i === a || i === b);
}
function wins(a: number[], b: number[]) {
  const i = a.findIndex((x, j) => x !== b[j]);
  return i < 0 || a[i] > b[i];
}
export function strengths(s: Sky, over: Overrides = {}) {
  const p = relative(s),
    rulers = lords.slice();
  const arc = (i: number) => (i >= 7 ? 30 - (s.longitudes[i] % 30) : s.longitudes[i] % 30);
  const occupants = (x: number) => p.filter((k) => k === x).length;
  const support = (x: number) =>
    [3, 4, rulers[x]].filter((i) => p[i] === x || signAspects(x).includes(signs[p[i]])).length;
  function length(x: number, i = rulers[x], adjust = true) {
    const n = wrap((p[i] - x) * foot(x));
    if (!n) return 12;
    const state = dignity(i, p[i]);
    return n + (!adjust ? 0 : state === 'Exalted' ? 1 : state === 'Debilitated' ? -1 : 0);
  }
  function strongerLord(x: number, a: number, b: number) {
    const rankedLord = ranked(over.planetOrder, a, b);
    if (rankedLord !== undefined) return rankedLord;
    if ((p[a] === x) !== (p[b] === x)) return p[a] === x ? b : a;
    const score = (i: number) => [
      occupants(p[i]),
      support(p[i]),
      Number(dignity(i, p[i]) === 'Exalted'),
      p[i] % 3,
      length(x, i),
      arc(i),
    ];
    return wins(score(a), score(b)) ? a : b;
  }
  const sc = over.scorpio ?? strongerLord(7, 2, 8),
    aq = over.aquarius ?? strongerLord(10, 6, 7);
  rulers[7] = sc;
  rulers[10] = aq;
  function score(x: number) {
    const i = rulers[x];
    return [
      occupants(x),
      support(x),
      Number(p.some((k, j) => k === x && dignity(j, x) === 'Exalted')),
      Number(parity(x) !== parity(p[i])),
      x % 3,
      arc(i),
    ];
  }
  function stronger(a: number, b: number) {
    const forced = over.opposites?.[a % 6];
    if (a % 6 === b % 6 && (forced === a || forced === b)) return forced;
    return ranked(over.signOrder, a, b) ?? (wins(score(a), score(b)) ? a : b);
  }
  const preferPlanet = (a: number, b: number) => ranked(over.planetOrder, a, b);
  return { p, rulers, preferPlanet, stronger, length, score, axis: (x: number) => stronger(x, wrap(x + 6)) };
}
