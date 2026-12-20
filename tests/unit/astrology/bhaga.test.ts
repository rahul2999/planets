import { test, expect } from 'vitest';
import { interval, bhagas, drekkanaNature, placements } from '../../../src/astrology/bhaga';
import { sky } from '../../../src/astrology/sky';
const data = sky(Date.UTC(2000, 0, 1), { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
test('degree ranges include only the left edge for all three settings', () => {
  for (const [i, edge] of placements.entries()) {
    const start = 22 - i / 2;
    expect(interval(120 + start, 22, edge).inside).toBe(true);
    expect(interval(120 + start - 0.001, 22, edge).inside).toBe(false);
    expect(interval(120 + start + 1, 22, edge).inside).toBe(false);
  }
});
test('table and edge selections only affect the appropriate positions', () => {
  const s = { ...data, longitudes: [19.5, 7.5, 0, 30, 60, 90, 120, 150, 330] };
  const a = bhagas(s, 'Saravali', 'End'),
    b = bhagas(s, 'Phala Deepika', 'End');
  expect(a.planets[1].inside).toBe(true);
  expect(b.planets[1].inside).toBe(false);
  expect(a.planets[0].inside).toBe(true);
  expect(a.planets.slice(2)).toEqual(b.planets.slice(2));
  expect(a.planets[8].degree).toBe(14);
  s.longitudes[1] = 20.5;
  for (const edge of placements) expect(bhagas(s, 'Jataka Parijata', edge).moon.inside).toBe(true);
});
test('ten degree boundaries, dual attributes and final sector', () => {
  expect(drekkanaNature(9.999).tags).toContain('Ayudha · weapon');
  expect(drekkanaNature(10).number).toBe(2);
  expect(drekkanaNature(30).tags).toContain('Pakshi · bird');
  expect(drekkanaNature(120).tags).toHaveLength(2);
  expect(drekkanaNature(359.999).tags).toContain('Sarpa · serpent');
});
