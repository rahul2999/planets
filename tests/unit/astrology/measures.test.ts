import { test, expect } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { bhavaBala, measures, reductions, reduceBindus } from '../../../src/astrology/measures';
import { shadbala } from '../../../src/astrology/strength';

test('trines reduce before paired signs and the two Pindas sum', () => {
  const raw = [4, 2, 0, 0, 2, 0, 4, 0, 1, 0, 0, 0];
  const r = reduceBindus(raw, [1]);
  expect(r.trine[0]).toBe(3);
  expect(r.final[6]).toBe(2);
  expect(r.pinda).toBe(r.rashi + r.graha);
});
test('all additional strengths use seven classical planets and finite units', () => {
  const s = sky(0, { name: 'Test', lat: 20, lon: 40, zone: 'UTC' });
  const rows = shadbala(s) ?? [];
  expect(bhavaBala(s, rows)).toHaveLength(12);
  expect(reductions(s)).toHaveLength(7);
  for (const r of rows) {
    const m = measures(s, r);
    for (const v of [m.vimshopaka, m.harsha, m.pancha]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(20);
    }
  }
});
