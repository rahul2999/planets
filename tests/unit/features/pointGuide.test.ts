import { expect, test } from 'vitest';
import { pointPlacement, sahamGuide, specialGuide } from '../../../src/features/reports/pointGuide';
import { sky, position } from '../../../src/astrology/sky';
import { points } from '../../../src/astrology/points';
import { sahams } from '../../../src/astrology/sahams';
const site = { name: 'Example', zone: 'UTC', lat: 0, lon: 0 };
const data = sky(Date.UTC(2000, 0, 1, 12), site);

test('a report includes each available special point exactly once', () => {
  const rows = specialGuide(data).flatMap((g) => g.rows);
  const values = points(data);
  expect(rows.map((r) => r.name).sort()).toEqual(Object.keys(values).sort());
  for (const row of rows) expect(row.longitude).toBe(position(values[row.name]));
});
test('point houses and nearest distances wrap at Aries and retain ties', () => {
  const s = { ...data, asc: 330, longitudes: [359, 1, 70, 100, 120, 150, 180, 210, 30] };
  expect(pointPlacement(s, 0)).toMatchObject({
    house: 2,
    navamsha: 'Aries',
    lord: 'Mars',
    nearest: 'Sun / Moon · 1° 00′',
    star: 'Ashwini · Pada 1 · Ketu',
  });
  expect(pointPlacement(s, 359.99)).toMatchObject({ house: 1, navamsha: 'Pisces' });
});
test('both daylight conventions include the actual correction in the Saham formula', () => {
  for (const s of [data, sky(Date.UTC(2000, 0, 1, 1), site)]) {
    const guide = sahamGuide(s);
    expect(guide?.day).toBe(s === data);
    expect(guide?.rows).toHaveLength(36);
    sahams(s).forEach((row, i) => {
      expect(guide?.rows[i].longitude).toBe(position(row.angle));
      expect(guide?.rows[i].note.endsWith(' + 30°')).toBe(!!row.correction);
    });
  }
});
test('missing solar events omit only time-dependent points', () => {
  const polar = sky(Date.UTC(2025, 5, 21, 12), { ...site, lat: 80 });
  expect(sahamGuide(polar)).toBeUndefined();
  const rows = specialGuide(polar).flatMap((g) => g.rows);
  expect(rows).toHaveLength(11);
  expect(rows.map((r) => r.name)).toContain('Dhuma');
});
