import { test, expect } from 'vitest';
import { markers, referenceLongitude, starContacts } from '../../../src/astrology/yogatara';
import { difference, defaults, longitudeAt, stars } from '../../../src/astrology/sky';

test('stellar designations are unique and sample positions reproduce the 1950 epoch', () => {
  expect(markers.length).toBe(stars.length);
  expect(new Set(markers.map((m) => m[1])).size).toBe(27);
  const tropical = { ...defaults, zodiac: 'Tropical' as const };
  // Published tropical positions, in degrees and minutes. Alpha Pegasi
  // satisfies the printed longitude even though one table labels it beta.
  for (const [index, d, m] of [
    [0, 33, 16],
    [3, 69, 5],
    [12, 192, 48],
    [13, 203, 8],
    [14, 203, 32],
    [24, 352, 47],
    [26, 19, 10],
  ]) {
    const lon = referenceLongitude(Date.UTC(1950, 0, 1), index, tropical);
    expect(Math.abs(difference(lon, d + m / 60)) * 60).toBeLessThan(4);
  }
  expect(markers[24][1]).toBe(113963);
  expect(referenceLongitude(Date.UTC(2025, 0, 1), 13, { ...defaults, zodiac: 'True Chitra' })).toBeCloseTo(
    180,
    3,
  );
});

test('the January 2025 Moon and Spica contact is independent of zodiac origin', () => {
  const query = { start: Date.UTC(2025, 0, 1), days: 31, settings: defaults, planet: 'Moon' };
  const hits = starContacts(query, 13);
  expect(hits).toHaveLength(1);
  const t = hits[0].at;
  // Independent Moshier Moon and astrometric Spica at equal longitude.
  expect(Math.abs(t - Date.UTC(2025, 0, 21, 4, 31, 36))).toBeLessThan(60000);
  expect(Math.abs(difference(longitudeAt(t, 1, defaults), referenceLongitude(t, 13, defaults)))).toBeLessThan(
    0.0001,
  );
  expect(starContacts({ ...query, settings: { ...defaults, zodiac: 'Tropical' } }, 13)[0].at).toBe(t);
  expect(hits[0].label).toContain('HIP 65474');
});
