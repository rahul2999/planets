import { test, expect } from 'vitest';
import { references } from '../../../src/astrology/reference';
import { sky, stars } from '../../../src/astrology/sky';
const sample = {
  ...sky(0, { lat: 0, lon: 0, name: 'Test', zone: 'UTC' }),
  asc: 359,
  longitudes: [4.999, 5, 10, 18, 25, 30, 35, 42, 50],
};
const rows = references(sample, false);
test('Krittika starts the fixed body map and Bharani ends it', () => {
  const map = rows.filter((r) => r.category === 'Nara Chakra');
  expect(map.map((r) => r.name)).toEqual([...stars.slice(2), ...stars.slice(0, 2)]);
  expect(map[0].description).toContain('Crown');
  expect(map[26].description).toContain('Soles');
  expect(map[24].description).toContain('Lagna');
});
test('group occupants by Amsa, including exact D30 boundaries in odd and even signs', () => {
  const rulers = rows.filter((r) => r.category === 'Rulers');
  expect(new Set(rulers.map((r) => r.name.split(' ')[0])).size).toBe(16);
  const ruler = (v: string) =>
    rulers.find((r) => r.name.startsWith('D30 ') && r.description.split(', ').includes(v))?.name;
  expect(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map(ruler)).toEqual(
    ['Agni', 'Vayu', 'Indra', 'Kubera', 'Varuna', 'Varuna', 'Kubera', 'Indra', 'Vayu'].map(
      (n) => 'D30 · ' + n,
    ),
  );
  expect(rows.filter((r) => r.category === 'Karakas')).toHaveLength(7);
  expect(references(sample, true).filter((r) => r.category === 'Karakas')).toHaveLength(8);
});
