import { starFraction, cycle, day, type Sky } from './sky';

export const years = [7, 20, 6, 10, 7, 18, 16, 19, 17];

export interface Period {
  start: number;
  end: number;
  index: number;
  lord: number;
}

function periods(first: number, start: number, duration: number, count: number) {
  let cursor = start;
  return Array.from({ length: count }, (_, i) => {
    const index = (first + i) % 9;
    const from = cursor;
    cursor += (duration * years[index]) / 120;
    return { index, lord: cycle[index], start: from, end: cursor };
  });
}

export function dasha(at: number, moon: number, days = 365.25) {
  const year = days * day;
  const star = starFraction(moon);
  const first = Math.floor(star) % 9;
  const start = at - (star % 1) * years[first] * year;
  const list = periods(first, start, 120 * year, 10);
  return list.filter((p) => p.start < at + 120 * year);
}

export function children(period: Period) {
  return periods(period.index, period.start, period.end - period.start, 9);
}

export function current(at: number, list: Period[]) {
  return list.find((p) => at >= p.start && at < p.end);
}

export function runningPeriods(s: Sky, now: number) {
  if (now < s.at || now >= s.at + 120 * (s.settings.year ?? 365.25) * day) return;
  const major = current(now, dasha(s.at, s.longitudes[1], s.settings.year));
  if (!major) return;
  const minor = current(now, children(major));
  return minor ? { major, minor } : undefined;
}

// One boundary even when both clocks change. Use the first whole second
// inside the new interval so the visible transit clock can reproduce it.
export function junctions(list: Period[], birth: number) {
  const path = list.flatMap((major) =>
    children(major).map((sub) => ({ major: major.lord, sub: sub.lord, start: sub.start })),
  );
  return path.slice(1).flatMap((after, i) => {
    const before = path[i];
    const at = Math.ceil(after.start / 1000) * 1000;
    return after.start > birth ? [{ before, after, at, major: before.major !== after.major }] : [];
  });
}
