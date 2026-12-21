import { test, expect } from 'vitest';
import { day, norm } from '../../../src/astrology/sky';
import {
  kaliDays,
  makaranda,
  traditionalPlace,
  historicalLongitudes,
} from '../../../src/astrology/makaranda';
test('Makaranda elapsed days begin at mean midnight in Ujjain', () => {
  const offset = ((75 + 46 / 60) / 360) * day;
  expect(kaliDays(Date.UTC(1612, 4, 15) - offset)).toBeCloseTo(1721500, 7);
  expect(kaliDays(Date.UTC(2017, 4, 10) - offset)).toBeCloseTo(1869418, 7);
  expect(makaranda(0).longitudes.slice(7)).toEqual([180, 0]);
});
test('the 1612 Kuja calculation is a reconstruction, with measured error against the printed example', () => {
  const r = makaranda(1721500).rows[2];
  const sun = 34 + 57 / 60 + 24 / 3600;
  const mars = 299 + 21 / 60 + 13 / 3600;
  expect(Math.abs(r.mean - mars) * 60).toBeLessThan(1);
  const p = traditionalPlace(2, mars, 130, sun);
  const published = 334 + 49 / 60 + 34 / 3600;
  expect(Math.abs(p.half - (17 + 11 / 60 + 19.5 / 3600)) * 60).toBeLessThan(1);
  expect(Math.abs(p.slow - (1 + 29 / 60 + 36 / 3600)) * 60).toBeLessThan(9);
  expect(Math.abs(p.last - (33 + 58 / 60 + 45.33 / 3600)) * 60).toBeLessThan(3);
  expect(Math.abs(r.longitude - published) * 60).toBeLessThan(6);
  expect(Math.abs(r.longitude - published) * 60).toBeGreaterThan(5);
});
test('all longitudes wrap correctly and the nodes stay opposed', () => {
  for (let year = 1900; year <= 2100; year++) {
    const s = historicalLongitudes(Date.UTC(year, 0, 1));
    expect(s.longitudes.every((n) => n >= 0 && n < 360)).toBe(true);
    expect(s.speed.every(Number.isFinite)).toBe(true);
    expect(norm(s.longitudes[7] - s.longitudes[8])).toBeCloseTo(180);
    for (const r of s.rows) expect(r.longitude).toBeCloseTo(norm(r.mean + r.slow + r.last));
  }
});
