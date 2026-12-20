import { bisect } from './month';
import { day, longitudeAt, type Settings } from './sky';
import { signOf, house } from './placements';

export const slowBodies = [4, 6, 7, 8] as const;
export interface TransitQuery {
  from: number;
  to: number;
  settings: Settings;
  body: (typeof slowBodies)[number];
  origin: number;
}
export const firstTransit = Date.UTC(1900, 0);
export const endTransit = Date.UTC(2101, 0);

export function periodTransits({ from, to, settings, body, origin }: TransitQuery) {
  const begin = Math.max(firstTransit, from);
  const end = Math.min(endTransit, to);
  const rows: { from: number; to: number; sign: number; house: number }[] = [];
  if (!(begin < end)) return rows;
  const angle = (at: number) => longitudeAt(at, body, settings);
  let cursor = begin;
  let position = angle(cursor);
  let start = cursor;
  let sign = signOf(position);
  function append(stop: number) {
    if (stop > start) rows.push({ from: start, to: stop, sign, house: house(sign, origin) });
    start = stop;
  }
  // Use a shorter step near a boundary to retain short retrograde visits.
  while (cursor < end) {
    const offset = position % 30;
    const next = Math.min(end, cursor + (Math.min(offset, 30 - offset) < 1 ? day / 12 : day));
    position = angle(next);
    const nextSign = signOf(position);
    if (nextSign !== sign) {
      append(bisect(cursor, next, (t) => signOf(angle(t)) !== sign));
      sign = nextSign;
    }
    cursor = next;
  }
  append(end);
  return rows;
}
