import { expect, test } from 'vitest';
import { transitBindus } from '../../../src/astrology/transitBindus';
import { sky } from '../../../src/astrology/sky';
import { reduceBindus } from '../../../src/astrology/measures';
const data = sky(0, { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
const birth = { ...data, asc: 330, longitudes: [0, 90, 60, 30, 0, 120, 180, 270, 90] };
test('one Saturn transit preserves points across Lagna, Moon and the major lord', () => {
  const live = { ...birth, longitudes: Array(9).fill(0) };
  const row = transitBindus(birth, live, 6, 6);
  expect(row.bases.map((x) => x?.house)).toEqual([2, 10, 7]);
  expect(row.points.reduce((n, x) => n + x.sources.length, 0)).toBe(row.total);
  for (const x of row.bases) if (x) expect(x.contributes).toBe(row.points[6].sources.includes(x.name));
  expect(transitBindus(birth, live, 6, 7).bases[2]?.contributes).toBeUndefined();
  expect(transitBindus(birth, live, 7, 1).points[7]).toBeUndefined();
  expect(transitBindus(birth, live, 6, undefined).bases[2]).toBeUndefined();
});
test('trine minimum is removed before lordship reduction', () => {
  const raw = [5, 0, 0, 0, 3, 0, 0, 0, 4, 0, 0, 0];
  const r = reduceBindus(raw, []);
  expect([r.trine[0], r.trine[4], r.trine[8]]).toEqual([2, 0, 1]);
  expect(raw[0]).toBe(5);
});
