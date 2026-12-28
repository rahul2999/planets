import { assert, test, expect } from 'vitest';
import { day, defaults, longitudeAt, lords } from '../../../src/astrology/sky';
import { yogaVisits } from '../../../src/astrology/yogaVisits';
import { signOf } from '../../../src/astrology/placements';

const query = { start: Date.UTC(2025, 0, 1), days: 150, planet: '', settings: defaults };

test('separates simultaneous exchanges without splitting one at unrelated ingresses', () => {
  const rows = yogaVisits(query).filter((r) => r.kind === 'Parivartana');
  const moon = rows.find((r) => r.body === 'Moon + Mars');
  const long = rows.filter((r) => r.body === 'Jupiter + Venus');
  assert(moon?.until && long[0]?.until);
  expect(long).toHaveLength(1);
  expect(moon.label).toContain('Aries / Cancer');
  expect(long[0].label).toContain('Taurus / Pisces');
  // Independently solved geocentric Moshier/Lahiri sign changes in UTC.
  const pairs = [
    [moon.at, Date.UTC(2025, 0, 7, 12, 20, 5)],
    [moon.until, Date.UTC(2025, 0, 9, 15, 16, 32)],
    [long[0].at, Date.UTC(2025, 0, 28, 1, 32, 36)],
    [long[0].until, Date.UTC(2025, 4, 14, 17, 6, 22)],
  ];
  for (const [actual, expected] of pairs) expect(Math.abs(actual - expected) / 60000).toBeLessThan(20);
  const simultaneous = rows.filter(
    (r) => r.at <= Date.UTC(2025, 3, 16) && r.until && r.until > Date.UTC(2025, 3, 16),
  );
  expect(simultaneous).toHaveLength(2);
  const mid = (moon.at + moon.until) / 2;
  expect(lords[signOf(longitudeAt(mid, 1, defaults))]).toBe(2);
  expect(lords[signOf(longitudeAt(mid, 2, defaults))]).toBe(1);
});

test('filtering by either participant retains the same sky-only intervals', () => {
  const selected = yogaVisits({ ...query, planet: 'Mars', days: 31 });
  expect(selected.every((r) => r.body.includes('Mars'))).toBe(true);
  const mars = selected.find((r) => r.kind === 'Chandra Mangala');
  assert(mars?.until);
  expect(yogaVisits({ ...query, planet: 'Moon', days: 31 })).toContainEqual(mars);
  expect(yogaVisits({ ...query, planet: 'Rahu', days: 31 })).toEqual([]);
  const clipped = yogaVisits({ ...query, planet: 'Venus', start: Date.UTC(2025, 2, 1), days: 1 });
  expect(clipped[0]).toMatchObject({
    kind: 'Parivartana',
    active: true,
    continues: true,
    until: Date.UTC(2025, 2, 1) + day,
  });
});
