import { test, expect } from 'vitest';
import { deltaT } from '../../../src/astrology/deltaT';
import { defaults, longitudeAt, luminaries, sky, difference, day } from '../../../src/astrology/sky';

test('terrestrial time uses the annual data and stays continuous at joins', () => {
  const epoch = Date.UTC(2000, 0, 1, 12);
  expect(deltaT((Date.UTC(2025, 0) - epoch) / day)).toBeCloseTo(69.1377, 4);
  for (const year of [1999, 2000, 2026, 2033]) {
    const ut = (Date.UTC(year, 0) - epoch) / day;
    expect(deltaT(ut + 1 / day)).toBeCloseTo(deltaT(ut - 1 / day), 6);
  }
});

test.each([
  ['1900-01-12T05:00Z', 47.95522841],
  ['2020-01-24T05:00Z', 271.49396907],
  ['2060-01-10T21:00Z', 0.08518772],
  ['2098-07-27T17:00Z', 90.55386132],
  ['2100-10-05T22:00Z', 197.97955733],
] as const)('lunar longitude agrees across charts, calendar and transit search at %s', (date, ref) => {
  const ms = Date.parse(date);
  const moon = sky(ms, { name: 'Test', lat: 0, lon: 0, zone: 'UTC' }).longitudes[1];
  expect(Math.abs(difference(moon, ref)) * 60).toBeLessThan(0.25);
  expect(luminaries(ms)[1]).toBeCloseTo(moon, 9);
  expect(longitudeAt(ms, 1, defaults)).toBeCloseTo(moon, 9);
});
