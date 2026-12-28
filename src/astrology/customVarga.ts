import { norm, type Sky } from './sky';
import { divide, methods, divisionPart } from './varga';
import type { Division } from './divisions';

export const offsets = {
  'Base sign': [0],
  'Odd/even · 1/7': [0, 6],
  'Odd/even · 1/9': [0, 8],
  'Odd/even · 1/5': [0, 4],
  'Odd/even · 1/11': [0, 10],
  'Odd/even · 1/3': [0, 2],
  'Modality · 1/5/9': [0, 4, 8],
  'Modality · 1/9/5': [0, 8, 4],
  'Element · 1/4/7/10': [0, 3, 6, 9],
  'Element · 1/10/7/4': [0, 9, 6, 3],
};
export function custom(
  x: number,
  n: number,
  base: 'Cyclic' | 'Aries' | 'Natal' = 'Cyclic',
  pattern: keyof typeof offsets = 'Base sign',
) {
  if (!Number.isInteger(n) || n < 1 || n > 300) throw new RangeError('Choose a division from 1 to 300.');
  const part = divisionPart(x % 30, n);
  if (base === 'Cyclic') return norm(30 * (Math.floor(x / 30) * n + part));
  const s = Math.floor(x / 30),
    sequence = offsets[pattern];
  return norm(((base === 'Natal' ? s : 0) + sequence[s % sequence.length]) * 30 + part * 30);
}
export const variants: Partial<Record<Division, string[]>> = {
  D2: ['Kashinatha', 'Cyclic', 'Own then opposite', 'Zigzag', 'From natal sign'],
  D3: ['Jagannatha', 'Somanatha', 'Cyclic', 'From natal sign', 'Modality · 1/5/9'],
  D4: ['Cyclic'],
  D5: ['Cyclic'],
  D8: ['From natal sign'],
  D9: ['From natal sign', 'Zigzag'],
  D11: ['Reverse signs'],
  D30: ['Cyclic', 'From natal sign'],
  D81: ['Zigzag'],
  D108: ['D12 then D9'],
};
export function method(id: Division, mode: string) {
  switch (mode) {
    case 'Jagannatha':
      return 'Start in the movable sign of the same element, then its fifth and ninth. Each third keeps the element and changes modality.';
    case 'Standard':
      return methods[id];
    case 'Somanatha':
      return 'Count the odd signs in order from Aries and even signs backward from Pisces. Give each sign three consecutive parts in its direction.';
    case 'Kashinatha':
      return 'The solar half takes the day sign of the ruler, the lunar half its night sign. Cancer and Leo form a pair.';
    case 'Cyclic':
      return (id === 'D3' ? 'Parivritti. ' : '') + 'Count continuously from Aries across the zodiac.';
    case 'Zigzag':
      return 'Count continuously from Aries, reversing the order of parts in even signs.';
    case 'From natal sign':
      return 'Count equal parts forwards from the natal sign.';
    case 'Own then opposite':
      return 'Map the first half to the original sign and the second half to its opposite.';
    case 'Reverse signs':
      return 'Count backwards through the zodiac starting at Pisces.';
    case 'Modality · 1/5/9':
      return 'Count forward from Aries, Leo or Sagittarius by modality.';
    default:
      return 'Apply D9 to the D12 longitude.';
  }
}
export function mapping(id: Division, mode = 'Standard'): (x: number) => number {
  if (id === 'D3' && mode === 'Parivritti') mode = 'Cyclic';
  if (mode === 'Standard' || !variants[id]?.includes(mode)) return (x) => divide(x, id);
  const n = Number(id.slice(1));
  return (x) => {
    const s = Math.floor(x / 30),
      within = divisionPart(x % 30, n),
      i = Math.floor(within),
      rem = (within - i) * 30;
    switch (mode) {
      case 'Kashinatha': {
        const day = s % 2 === i;
        const dest = day ? [7, 6, 5, 4, 4, 5, 6, 7, 11, 10, 10, 11] : [0, 1, 2, 3, 3, 2, 1, 0, 8, 9, 9, 8];
        return dest[s] * 30 + rem;
      }
      case 'Jagannatha':
        return norm(30 * ([0, 9, 6, 3][s % 4] + 4 * i) + rem);
      case 'Somanatha': {
        const start = s % 2 ? 11 - 3 * ((11 - s) / 2) : 3 * (s / 2);
        return norm(30 * (start + (s % 2 ? -i : i)) + rem);
      }
      case 'Own then opposite':
        return norm(s * 30 + 180 * i + rem);
      case 'Zigzag':
        return norm((s * n + (s % 2 ? n - 1 - i : i)) * 30 + rem);
      case 'From natal sign':
        return custom(x, n, 'Natal');
      case 'Reverse signs':
        return norm(30 * (11 - s * n - i) + rem);
      case 'D12 then D9':
        return divide(divide(x, 'D12'), 'D9');
      case 'Modality · 1/5/9':
        return custom(x, n, 'Aries', mode);
      default:
        return custom(x, n);
    }
  };
}
export function project(data: Sky, map: (x: number) => number): Sky {
  return { ...data, asc: map(data.asc), longitudes: data.longitudes.map(map) };
}
