import { expect, test } from 'vitest';
import { defaults, sky, validSettings } from '../../../src/astrology/sky';
import { dasha } from '../../../src/astrology/timing';
import { calendar } from '../../../src/astrology/calendar';
const site = { name: 'Test', zone: 'UTC', lat: 10, lon: 80 };
test('custom epoch and Spica settings use the same sky and different origins', () => {
  const date = Date.UTC(2000, 0, 1, 12);
  const a = sky(date, site, { ...defaults, zodiac: 'True Chitra' });
  expect(a.offset).toBeCloseTo(23.84, 1);
  const b = sky(date, site, { ...defaults, zodiac: 'Custom', custom: 15 });
  expect(b.offset).toBeCloseTo(15, 2);
  expect(a.longitudes[1] + a.offset).toBeCloseTo(b.longitudes[1] + b.offset);
  for (const input of [
    { zodiac: 'Custom' },
    { custom: 181 },
    { houses: 'unknown' },
    { year: 0 },
    { month: 'bad' },
  ])
    expect(validSettings({ ...defaults, ...input })).toBe(false);
});
test('lunar months diverge after full moon and the Dasha clock scales', () => {
  const date = Date.UTC(2024, 3, 1, 12);
  expect(calendar(date, site, defaults).month).toBe('Phalguna');
  expect(calendar(date, site, { ...defaults, month: 'Purnimanta' }).month).toBe('Chaitra');
  expect(dasha(0, 0, 360)[0].end).toBe(7 * 360 * 86400000);
});
