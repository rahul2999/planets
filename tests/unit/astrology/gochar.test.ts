import { test, expect } from 'vitest';
import { moving } from '../../../src/astrology/gochar';
import { sky } from '../../../src/astrology/sky';
test('Kakshya divides each sign into eighths and Vedha excludes the Sun and Saturn pair', () => {
  const s = sky(0, { lat: 28, lon: 77, zone: 'UTC', name: 'Test' });
  const natal = { ...s, longitudes: s.longitudes.map(() => 0) };
  const t = { ...s, longitudes: [60, 33.75, 67.5, 101.25, 135, 170, 240, 22.5, 26.25] };
  const a = moving(natal, t);
  expect(a[0].moon).toBe(3);
  expect(a[0].blocked).toEqual([]);
  expect(a.slice(0, 5).map((r) => r.lord)).toEqual(['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus']);
  expect(
    moving(natal, { ...t, longitudes: t.longitudes.map((v, i) => (i === 3 ? 245 : v)) })[0].blocked,
  ).toEqual(['Mercury']);
  expect(a[7].kak).toBeUndefined();
});
