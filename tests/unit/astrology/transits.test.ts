import { assert, expect, test } from 'vitest';
import { day, defaults, difference, longitudeAt } from '../../../src/astrology/sky';
import { saturnCycles, retrogrades, eclipsePeaks, searchTransits } from '../../../src/astrology/transits';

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

test('conjunctions, retrograde spans and Saturn re-entry stay ordered', () => {
  const start = Date.UTC(2024, 3, 1);
  const input = { start, natal: [0, 0], settings: defaults };
  const found = searchTransits(input);
  const meet = found.find((e) => e.type === 'Conjunction' && e.body === 'Sun' && e.other === 'Moon');
  assert(meet);
  expect(
    Math.abs(difference(longitudeAt(meet.at, 0, defaults), longitudeAt(meet.at, 1, defaults))),
  ).toBeLessThan(0.001);
  const mercury = retrogrades(start, start + 31 * day, found, defaults).find((r) => r.name === 'Mercury');
  assert(mercury);
  expect(new Date(mercury.to).getUTCDate()).toBe(25);
  const saturn = saturnCycles(input);
  expect(saturn[0].sign).toBe('Pisces');
  expect(saturn.some((r) => r.again)).toBe(true);
  expect(saturn.every((r, i) => r.to > r.from && (!i || saturn[i - 1].to <= r.from))).toBe(true);
});
