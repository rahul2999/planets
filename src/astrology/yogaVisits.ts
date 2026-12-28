import { day, longitudeAt, lords, planets } from './sky';
import { signs } from './chart';
import { angular, signOf } from './placements';
import { sweep, type Crossing, type CrossingQuery } from './crossings';
import { visits } from './zoneVisits';

// These rules depend only on the two moving signs. Test at each ingress
// of either participant so other planets never split an ongoing exchange.
export function yogaVisits({ start, days, planet, settings }: CrossingQuery) {
  const end = start + days * day;
  const rows: Crossing[] = [];
  const edges = signs.map((_, i) => i * 30);
  const boundaries = planets.slice(0, 7).map((_, i) => {
    const times: number[] = [];
    sweep(
      start,
      end,
      (t) => longitudeAt(t, i, settings),
      edges,
      (at) => times.push(at),
    );
    return times;
  });
  function pair(kind: string, i: number, j: number, test: (a: number, b: number) => boolean) {
    if (planet && planets[i] !== planet && planets[j] !== planet) return;
    const sign = (t: number, index: number) => signOf(longitudeAt(t, index, settings));
    const cuts = [...boundaries[i], ...boundaries[j]];
    const body = planets[i] + ' + ' + planets[j];
    const intervals = visits(start, end, cuts, (t) => test(sign(t, i), sign(t, j)), body, kind);
    for (const hit of intervals) {
      const a = sign(hit.at, i),
        b = sign(hit.at, j);
      rows.push({ ...hit, label: kind + ' · ' + signs[a] + (a === b ? '' : ' / ' + signs[b]) });
    }
  }
  for (let i = 0; i < 7; i++) {
    for (let j = i + 1; j < 7; j++) pair('Parivartana', i, j, (a, b) => lords[a] === j && lords[b] === i);
  }
  pair('Budha Aditya', 0, 3, (a, b) => a === b);
  pair('Chandra Mangala', 1, 2, (a, b) => a === b);
  pair('Gaja Kesari', 1, 4, angular);
  return rows.sort((a, b) => a.at - b.at);
}
