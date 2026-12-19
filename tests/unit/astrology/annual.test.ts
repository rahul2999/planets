import { expect, test } from 'vitest';
import { progressed, shares, patyayini } from '../../../src/astrology/annual';
import { sky } from '../../../src/astrology/sky';
const s = {
  ...sky(0, { lat: 0, lon: 0, zone: 'UTC', name: 'Test' }),
  asc: 355,
  longitudes: [1, 2, 9, 9, 14, 20, 0, 20, 200],
};
test('Moon progresses by one star and Lagna by one sign with both directions wrapping', () => {
  expect(progressed(s, 1, true)).toBe(25);
  expect(progressed(s, -1, false)).toBeCloseTo(362 - 360 / 27);
});
test('Patyayini sorts by degree, skips ties and zero shares and conserves the full span', () => {
  const order = shares(s);
  expect(order.map((r) => r.name)).toEqual(['Sun', 'Moon', 'Mars', 'Jupiter', 'Venus', 'Lagna']);
  const list = patyayini(order, { start: 0, end: 250, lead: 0 });
  expect(list[2]).toEqual({ start: 20, end: 90, lead: 2 });
  const sub = patyayini(order, list[2]);
  expect(sub[0].lead).toEqual(2);
  expect(sub[0].end).toBeCloseTo(39.6);
  expect(sub.at(-1)?.end).toBe(90);
  expect(shares({ ...s, asc: 0, longitudes: s.longitudes.map(() => 0) })).toEqual([]);
});
