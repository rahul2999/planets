import { test, expect } from 'vitest';
import { tabularManda } from '../../../src/astrology/manda';
import { day, norm } from '../../../src/astrology/sky';
import {
  type MandaMethod,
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

test('Makaranda tables use measured anchors, the second quadrant and odd reflection', () => {
  // Arcminutes at 10, 90 and 170 degrees in planet order.
  for (const [i, x] of [
    [111, 689, 136],
    [47, 267, 51],
    [52, 305, 57],
    [19, 105, 20],
    [76, 459, 87],
  ].entries()) {
    for (const [k, deg] of [10, 90, 170].entries())
      expect(tabularManda(i + 2, deg) * 60).toBeCloseTo(x[k], 9);
    for (let d = 0; d <= 180; d += 0.5) {
      const v = tabularManda(i + 2, d);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(tabularManda(i + 2, -d)).toBeCloseTo(-v, 9);
      expect(tabularManda(i + 2, d + 360)).toBeCloseTo(v, 9);
    }
    expect(tabularManda(i + 2, 180)).toBe(0);
    expect(tabularManda(i + 2, 360)).toBe(0);
  }
});
test('the 1612 Mars table example reproduces the steps at the published input angles', () => {
  const r = traditionalPlace(2, 299 + 21 / 60 + 13 / 3600, 130, 34 + 57 / 60 + 24 / 3600, 'Tables');
  const seconds = (degrees: number) => Math.abs(degrees) * 3600;
  expect(seconds(r.half - (17 + 11 / 60 + 19.5 / 3600))).toBeLessThan(20);
  expect(seconds(r.slow - (1 + 29 / 60 + 36 / 3600))).toBeLessThan(20);
  expect(seconds(r.last - (33 + 58 / 60 + 45.33 / 3600))).toBeLessThan(20);
  const published = 334 + 49 / 60 + 34 / 3600;
  expect(seconds(r.longitude - published)).toBeLessThan(5);
  expect(seconds(makaranda(1721500, 'Tables').rows[2].longitude - published)).toBeLessThan(16);
});
test('the 2013 example gives a different comparison for the two methods', () => {
  // Venugopal et al., section 3.2, 14 November 2013, Ujjain midnight.
  const offset = ((75 + 46 / 60) / 360) * day;
  expect(kaliDays(Date.UTC(2013, 10, 14) - offset)).toBeCloseTo(1868145, 7);
  const printed = 142 + 2 / 60 + 24 / 3600;
  const diff = (method: MandaMethod) => (makaranda(1868145, method).rows[2].longitude - printed) * 60;
  expect(diff('Epicycles')).toBeCloseTo(-1.02, 2);
  expect(diff('Tables')).toBeCloseTo(-8.23, 2);
});
test('changing Manda leaves the underlying means and nodes alone and recomputes motion', () => {
  for (const year of [1900, 2000, 2100]) {
    const ms = Date.UTC(year, 0, 1);
    const a = historicalLongitudes(ms),
      b = historicalLongitudes(ms, 'Tables');
    expect(a.longitudes.slice(7)).toEqual(b.longitudes.slice(7));
    expect(a.rows.map((r) => r.mean)).toEqual(b.rows.map((r) => r.mean));
    expect(b.speed).not.toEqual(a.speed);
    expect(b.speed.every(Number.isFinite)).toBe(true);
  }
});
