import { test, expect } from 'vitest';
import { houses, houseSystems, type System } from '../../../src/astrology/houses';
import { sky } from '../../../src/astrology/sky';
const s = {
  ...sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', zone: 'UTC', lat: 30, lon: 0 }),
  sidereal: 77,
  offset: 0,
  asc: 168.67893331,
};
test('eleventh cusps agree with an independent J2000 reference at RAMC 77° and 30° north', () => {
  const expected: Partial<Record<System, number>> = {
    Placidus: 109.860222,
    Koch: 109.490019,
    Regiomontanus: 111.829712,
    Campanus: 108.108712,
    Alcabitius: 106.473159,
    'Axial rotation': 105.669119,
    'Polich/Page': 109.826804,
    Porphyry: 108.253233,
  };
  for (const system of houseSystems) {
    const result = houses(s, system);
    expect(result.flatMap((r) => r.occupants).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const x = expected[system];
    if (x) expect(result[10].start).toBeCloseTo(x, 4);
  }
});
test('rotate the cusp grid for a Moon or Sun reference', () => {
  expect(houses(s, 'Placidus', 'Start', 'Moon')[0].start).toBeCloseTo(s.longitudes[1]);
  expect(houses(s, 'Koch', 'Middle', 'Sun')[0].center).toBeCloseTo(s.longitudes[0]);
  expect(houses({ ...s, site: { ...s.site, lat: 87 } }, 'Koch')).toEqual([]);
});
