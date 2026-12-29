import { test, expect } from 'vitest';
import { aadityaChecks, aadityaDates } from '../../../src/astrology/aaditya';
import { bijaOptions } from '../../../src/astrology/makaranda';
import { printedClock } from '../../../src/astrology/printedEntry';

test('four Aaditya day labels agree with Kashi sunrise elongations', () => {
  // Separate Kashi daily table. Sign (Aries = 0), degrees, minutes, seconds.
  const pairs = [
    [
      [2, 27, 50, 34],
      [3, 5, 18, 5],
    ],
    [
      [3, 22, 35, 34],
      [2, 16, 19, 34],
    ],
    [
      [5, 24, 51, 47],
      [6, 23, 17, 21],
    ],
    [
      [6, 9, 49, 2],
      [1, 3, 50, 1],
    ],
  ];
  const arc = ([s, d, m, v]: number[]) => ((30 * s + d) * 60 + m) * 60 + v;
  const cycle = 360 * 3600;
  expect(
    pairs.map(([sun, moon]) => 1 + Math.floor(((arc(moon) - arc(sun) + cycle) % cycle) / (12 * 3600))),
  ).toEqual([1, 27, 3, 18]);
  expect(aadityaDates.map((r) => new Date(r.date).getUTCDay())).toEqual([3, 1, 2, 3]);
  expect(aadityaDates.map((r) => r.label)).toEqual([
    'Shukla Pratipada',
    'Krishna Dwadashi',
    'Shukla Tritiya',
    'Krishna Tritiya',
  ]);
});
test('compare the sunrise labels and keep the online ending on the correct civil day', () => {
  for (const method of ['Tables', 'Epicycles'] as const) {
    for (const bija of bijaOptions) {
      const rows = aadityaChecks(method, bija);
      expect(rows.map((r) => r.name === r.expected)).toEqual([true, true, true, false]);
      expect(rows[3]).toMatchObject({ name: 'Krishna Dwitiya', offset: null });
      if (method === 'Tables' && bija === 'Mercury +16') {
        expect(rows.map((r) => r.offset?.toFixed(1) ?? null)).toEqual(['-7.0', '-7.9', '15.8', null]);
      }
      expect(rows.map((r) => printedClock(r.reference, r.date))).toEqual([
        '13:33:00',
        '05:59:00',
        '21:49:00',
        '03:57:00 +1',
      ]);
    }
  }
});
