import { test, expect } from 'vitest';
import { lot, sahams } from '../../../src/astrology/sahams';
import { sky } from '../../../src/astrology/sky';
const s = sky(0, { lat: 0, lon: 0, name: 'Test', zone: 'UTC' });
test('correction checks the forward arc including both endpoints and crossing zero', () => {
  expect(lot(10, 350, 0)).toEqual({ angle: 20, correction: 0 });
  expect(lot(10, 350, 10)).toEqual({ angle: 30, correction: 0 });
  expect(lot(10, 350, 350)).toEqual({ angle: 10, correction: 0 });
  expect(lot(10, 350, 340)).toEqual({ angle: 30, correction: 30 });
});
test('night chart reproduces Artha, Samartha and Vanik to the minute', () => {
  const m = (d: number, t: number) => d + t / 60;
  const data = {
    ...s,
    asc: m(280, 50),
    longitudes: [0, m(345, 14), m(354, 58), m(311, 28), 0, 0, m(19, 10), 0, 180],
  };
  const rows = sahams(data, false);
  expect(new Set(rows.map((x) => x.name)).size).toBe(36);
  expect(rows.find((x) => x.name === 'Artha')?.angle).toBeCloseTo(212.5);
  expect(rows.find((x) => x.name === 'Samartha')?.angle).toBeCloseTo(m(335, 2));
  expect(rows.find((x) => x.name === 'Vanik')?.angle).toBeCloseTo(m(247, 4));
});
test('fixed formulas and Mars rising are handled separately from ordinary reversal', () => {
  const chart = { ...s, asc: 0 };
  const day = sahams(chart, true),
    night = sahams(chart, false);
  expect(day[6].formula).toBe('Jupiter − Mars + Lagna');
  expect(day[0].angle).toBeCloseTo(night[1].angle);
  expect(day[7].angle).toBeCloseTo(night[7].angle);
  expect(day[24].formula).toMatch(/Saturn − Sun/);
  expect(night[24].formula).toMatch(/Saturn − Moon/);
  expect(sahams(sky(Date.UTC(2000, 5, 21), { ...s.site, lat: 85 }))).toEqual([]);
});
