import { test, expect } from 'vitest';
import {
  annual,
  bhadra,
  cells,
  circles,
  patterns,
  seedOf,
  tripataki,
  align,
} from '../../../src/astrology/chakra';
import { ring, star28 } from '../../../src/astrology/points';
import { sky, difference } from '../../../src/astrology/sky';
const s = sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', zone: 'UTC', lat: 28, lon: 77 });
test('all star diagrams include Abhijit and all ten markers once', () => {
  expect(star28(276 + 40 / 60)).toBe(21);
  expect(star28(280 + 53 / 60 + 20 / 3600)).toBe(22);
  expect(
    bhadra
      .flat()
      .filter((v) => typeof v === 'number')
      .sort((a, b) => a - b),
  ).toEqual(ring.map((_, i) => i));
  expect(align(0, 30)).toBe(true);
  expect(align(0, 29)).toBe(false);
  for (const mode of patterns) {
    const table = cells(mode, 27, s);
    expect(table[1].name).toBe('Ashwini');
    expect(table.flatMap((x) => x.bodies)).toHaveLength(10);
  }
  expect(
    cells('Kota', 3, s)
      .filter((x) => x.part === 'Stambha')
      .map((x) => x.name),
  ).toEqual(['Punarvasu', 'Chitra', 'Uttara Ashadha', 'Revati']);
});
test('the annual seed uses the return ascendant and Tripataki counts nodes backwards', () => {
  const a = annual(s, 41);
  if (!a) throw Error();
  expect(difference(a.longitudes[0], s.longitudes[0])).toBeCloseTo(0, 4);
  expect(seedOf('Kalachakra', s, a, true)).toBe(star28(a.asc));
  expect(seedOf('Kota', s, a, true)).toBe(star28(s.longitudes[1]));
  expect(tripataki(s, 41).map((x) => x.offset)).toEqual([0, 4, 4, 0, 0, 0, 0, -4, -4]);
  expect(tripataki(s, 9)[1].offset).toBe(8);
  expect(annual(s, 999)).toBeUndefined();
  expect(circles(s).flatMap((x) => x.flatMap((a) => a.bodies))).toHaveLength(27);
});
