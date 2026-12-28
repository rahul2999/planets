import { test, expect } from 'vitest';
import { explain, instantGuide, upcomingDays } from '../../../src/astrology/panchangGuide';
import { defaults } from '../../../src/astrology/sky';
const site = { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' };
test('a Bhadra Tithi, weekday and qualifying star must coincide', () => {
  expect(instantGuide(Date.parse('2025-07-06T21:45:00+05:30'), site, defaults).selected.yoga).toBe(
    'Tripushkar',
  );
  expect(explain(41, 55, 2).yoga).toBe('Dwipushkar');
  expect(explain(41, 55, 3).yoga).toBeUndefined();
  expect(explain(0, 359, 0).deity).toBe('Pitris');
  expect(explain(0, 0, 0).deity).toBe('Agni');
});
test('a full Moon before sunrise changes the Tithi before the sunrise weekday', () => {
  const before = instantGuide(Date.parse('2024-04-24T05:27:00+05:30'), site, defaults);
  expect(before.date).toBe('2024-04-23');
  expect(before.selected.tithi).toBe('Krishna Pratipada');
  const r = upcomingDays('2024-04-24', site, defaults);
  expect(r.days[0].weekday).toBe('Mercury');
  expect(r.days[0].tithi).toBe('Krishna Pratipada');
  expect(r.days).toHaveLength(31);
});
