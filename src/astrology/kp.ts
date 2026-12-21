import { cycle, norm, stars, planets } from './sky';
import { years } from './timing';
import type { Division } from './divisions';

export const classical: Division[] = [
  'D1',
  'D2',
  'D3',
  'D4',
  'D7',
  'D9',
  'D10',
  'D12',
  'D16',
  'D20',
  'D24',
  'D27',
  'D30',
  'D40',
  'D45',
  'D60',
];
const nadiCuts = [
  ...new Set(
    classical.flatMap((id) => {
      const n = Number(id.slice(1));
      return Array.from({ length: n }, (_, i) => (30 * i) / n);
    }),
  ),
]
  .sort((a, b) => a - b)
  .concat(30);
export function nadi(x: number, uniform: boolean) {
  const part = x % 30;
  const slot = Math.min(
    149,
    uniform ? Math.floor(part * 5 + 1e-11) : nadiCuts.findIndex((v) => v > part + 1e-12 || v === 30) - 1,
  );
  const s = Math.floor(x / 30);
  const order = [slot + 1, 150 - slot, ((slot + 75) % 150) + 1][s % 3];
  return { slot: slot + 1, order };
}
// Arcseconds keep the six sign splits distinct from exact sub boundaries.
const boundaries = new Set(Array.from({ length: 13 }, (_, i) => 108000 * i));
for (let star = 0; star < 27; star++) {
  let at = star * 48000;
  for (let i = 0; i < 9; i++) {
    boundaries.add(at);
    at += 400 * years[(star + i) % 9];
  }
}
export const kpCuts = [...boundaries].sort((a, b) => a - b).map((x) => x / 3600);

export function chain(angle: number) {
  const x = norm(angle) * 3600;
  const star = Math.floor(x / 48000 + 1e-12) % 27;
  let first = star % 9,
    lo = star * 48000,
    width = 48000;
  const result = [{ lord: cycle[first], start: lo / 3600, end: (lo + width) / 3600 }];
  for (let k = 0; k < 5; k++) {
    const unit = width / 120;
    for (let i = 0; i < 9; i++) {
      const index = (first + i) % 9;
      const size = unit * years[index];
      if (x < lo + size - 1e-8 || i === 8) {
        first = index;
        width = size;
        break;
      }
      lo += size;
    }
    result.push({ lord: cycle[first], start: lo / 3600, end: (lo + width) / 3600 });
  }
  return { star: stars[star], levels: result, names: result.map((r) => planets[r.lord]) };
}
export function prasna(number: number, count: 108 | 249 | 1800, uniform = false) {
  if (!Number.isInteger(number) || number < 1 || number > count) return;
  const cut = (i: number) =>
    count === 249
      ? kpCuts[i]
      : count === 1800 && !uniform
        ? Math.floor(i / 150) * 30 + nadiCuts[i % 150]
        : (i * 360) / count;
  const start = cut(number - 1),
    end = cut(number);
  return { start, end, asc: (start + end) / 2 };
}
