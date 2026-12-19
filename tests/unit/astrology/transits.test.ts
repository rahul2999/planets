import { assert, expect, test } from 'vitest';
import { day, defaults, difference, longitudeAt } from '../../../src/astrology/sky';
import { eclipsePeaks, searchTransits } from '../../../src/astrology/transits';

test('finds sign and mansion changes, stations, phases and exact contacts', () => {
  const start = Date.UTC(2024, 3, 1);
  const events = searchTransits({ start, settings: defaults, natal: [0, 180, 359] });
  const sun = events.find((e) => e.body === 'Sun' && e.type === 'Sign');
  assert(sun);
  expect(sun.label).toBe('Enters Aries');
  expect(events.filter((e) => e.type === 'Nakshatra' && e.body === 'Moon').length).toBeGreaterThan(27);
  expect(events.filter((e) => e.type === 'Station' && e.body === 'Mercury').map((e) => e.label)).toEqual([
    'Turns retrograde',
    'Turns direct',
  ]);
  const moon = events.find((e) => e.label === 'New Moon');
  assert(moon);
  expect(Math.abs(moon.at - Date.UTC(2024, 3, 8, 18, 21))).toBeLessThan(10 * 60000);
  for (const entry of events.filter((e) => e.body === 'Moon' && e.label === 'Meets natal Sun')) {
    expect(Math.abs(difference(longitudeAt(entry.at, 1, defaults), 0))).toBeLessThan(0.001);
  }
  expect(events.some((e) => e.body === 'Sun' && e.label === 'Meets natal Moon')).toBe(false);
  expect(events.every((e) => e.at >= start && e.at <= start + 31 * day)).toBe(true);
  expect(eclipsePeaks(start)[0][1].peak.date.getUTCDate()).toBe(8);
});
