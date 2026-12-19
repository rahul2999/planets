import { cycle, day } from './sky';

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
  const star = (moon * 27) / 360;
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
