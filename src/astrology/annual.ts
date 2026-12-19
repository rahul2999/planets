import { norm, planets, type Sky } from './sky';

export function progressed(s: Sky, steps: number, lagna: boolean) {
  return norm((lagna ? s.asc : s.longitudes[1]) + steps * (lagna ? 30 : 360 / 27));
}
export function shares(data: Sky) {
  const ranks = [...data.longitudes.slice(0, 7), data.asc]
    .map((x, i) => ({ name: i === 7 ? 'Lagna' : planets[i], arc: x % 30 }))
    .sort((a, b) => a.arc - b.arc);
  const end = ranks[7].arc;
  return ranks
    .map((r, i) => ({ ...r, weight: end ? (r.arc - (ranks[i - 1]?.arc ?? 0)) / end : 0 }))
    .filter((r) => r.weight > 0);
}
export type Interval = { start: number; end: number; lead: number };
export function patyayini(order: ReturnType<typeof shares>, parent: Interval) {
  let cursor = parent.start;
  return order.map((_, j) => {
    const start = cursor,
      lead = (j + parent.lead) % order.length;
    cursor = j === order.length - 1 ? parent.end : cursor + order[lead].weight * (parent.end - parent.start);
    return { start, end: cursor, lead };
  });
}
