import { norm } from './sky';

export const sensitiveTypes = [
  'Gandanta',
  'Pushkara Navamsha',
  'Pushkara Bhaga',
  'Lunar Bhaga',
  'Bhrigu Bindu',
];

const ninths = [
  [7, 9],
  [3, 5],
  [6, 8],
  [1, 3],
];
const degrees = [21, 14, 24, 7];

export function bhriguBindu(moon: number, rahu: number) {
  return norm(rahu + norm(moon - rahu) / 2);
}

export const gandantaEdges = [0, 120, 240].flatMap((x) => [(x || 360) - 0.8, x + 0.8]);
export function gandanta(angle: number) {
  const base = Math.floor(angle / 120) * 120;
  return angle < base + 0.8 || angle >= base + 120 - 0.8;
}
export const pushkaraNavamshaEdges = Array.from({ length: 12 }, (_, i) =>
  ninths[i % 4].flatMap((n) => [i * 9 + n - 1, i * 9 + n].map((j) => (j * 10) / 3)),
).flat();
export function pushkaraNavamsha(angle: number) {
  const sector = Math.floor((angle * 3) / 10);
  return ninths[Math.floor(angle / 30) % 4].includes((sector % 9) + 1);
}
export const bhagaEdges = (table: number[]) =>
  Array.from({ length: 12 }, (_, i) => {
    const end = i * 30 + table[i % table.length];
    return [end - 1, end];
  }).flat();
export const pushkaraBhagaEdges = bhagaEdges(degrees);
export function pushkaraBhaga(angle: number) {
  return Math.floor(angle % 30) + 1 === degrees[Math.floor(angle / 30) % 4];
}
