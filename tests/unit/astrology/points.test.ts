import { expect, test } from 'vitest';
import { sky, norm } from '../../../src/astrology/sky';
import {
  solarPoints,
  latta,
  starAspects,
  points,
  sphutas,
  timeParts,
  varnada,
} from '../../../src/astrology/points';
const s = sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', zone: 'UTC', lon: 0, lat: 25 });
test('moving points wrap and Saturn and lordless slots differ', () => {
  const a = points(s);
  expect(a.Upaketu).toBeCloseTo(norm(s.longitudes[0] - 30));
  expect(a.Gulika).not.toBe(points(s, 'Sunrise', 7).Gulika);
  expect(timeParts(s, '06:00 mean solar')?.hour).toBeCloseTo(6);
  expect(varnada(6, 7)).toBe(0);
  expect(latta(4, 0)).toBe('Vishakha');
  expect(Object.values(a).every((x) => x >= 0 && x < 360)).toBe(true);
});
test('Prasna Marga points retain the full intermediate angle', () => {
  const p = sphutas(43 + 9 / 60, 301.2, 18 + 29 / 60, 64 + 26 / 60);
  expect(p['Prana sphuta']).toBeCloseTo(280 + 11 / 60);
  expect(p['Mrityu sphuta']).toBeCloseTo(32 + 14 / 60);
  expect(p.Trisphuta).toBeCloseTo(126 + 4 / 60);
});

test('natal and moving star aspects count inclusively and wrap to Ashwini', () => {
  expect(starAspects(26, 2)).toEqual(['Revati', 'Bharani', 'Ardra', 'Punarvasu', 'Chitra']);
  expect(starAspects(13, 0)).toEqual(['Revati', 'Ashwini']);
  expect(starAspects(26, 7)).toEqual([]);
  expect(starAspects(0, 8)).toEqual([]);
});

test('Vyatipata methods reproduce the Aries example and preserve the other solar points', () => {
  const offset = solarPoints(20, 'Add 53°20′');
  const mirror = solarPoints(20, 'Reflection');
  expect(Object.values(offset).map((a) => Math.round(a * 60))).toEqual([9200, 12400, 1600, 20000, 21000]);
  expect(Object.values(mirror).map((a) => Math.round(a * 60))).toEqual([9200, 12400, 1600, 20000, 21000]);
  expect(solarPoints(0, 'Reflection').Vyatipata).toBeCloseTo(226 + 2 / 3);
  expect(solarPoints(0, 'Add 53°20′').Vyatipata).toBeCloseTo(186 + 2 / 3);
  for (const sun of [0, 20, 30, 226 + 2 / 3, 359.999]) {
    for (const method of ['Reflection', 'Add 53°20′'] as const) {
      const row = solarPoints(sun, method);
      expect(norm(row.Parivesha - row.Vyatipata)).toBeCloseTo(180);
      expect(norm(row.Upaketu - sun)).toBeCloseTo(330);
    }
  }
});
