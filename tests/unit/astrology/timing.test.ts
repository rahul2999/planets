import { assert, expect, test } from 'vitest';
import { calendar, limbs, nextChange, panchang } from '../../../src/astrology/calendar';
import { defaults, day } from '../../../src/astrology/sky';
import { children, current, dasha } from '../../../src/astrology/timing';

test('Tithi, Karana and Nakshatra wrap at the correct boundaries', () => {
  expect(limbs(0, 0)).toMatchObject({
    Tithi: 'Shukla Pratipada',
    Nakshatra: 'Ashwini',
    Karana: 'Kimstughna',
  });
  expect(limbs(0, 6).Karana).toBe('Bava');
  expect(limbs(0, 359).Tithi).toBe('Krishna Amavasya');
  const at = Date.UTC(2024, 3, 8, 17);
  expect(panchang(at).Tithi).toBe('Krishna Amavasya');
  const end = nextChange(at, 'Tithi');
  expect(end).toBeGreaterThan(at);
  expect(end).toBeLessThan(at + day / 8);
  expect(panchang(end).Tithi).toBe('Shukla Pratipada');
});
test('local day spans rising and setting on different UTC dates', () => {
  const { times, periods } = calendar(
    Date.UTC(2025, 5, 1, 4),
    { name: 'Test', lat: -33.87, lon: 151.21, zone: 'Australia/Sydney' },
    defaults,
  );
  assert(typeof times.Sunset === 'number');
  expect(times.Sunrise).toBeLessThan(times.Sunset);
  expect(periods).toHaveLength(4);
});
test('Vimshottari subperiods partition each lord and use half-open boundaries', () => {
  const main = dasha(0, 0);
  expect(main).toHaveLength(9);
  expect(main[0].lord).toBe(8);
  expect(main[8].end).toBe(120 * 365.25 * day);
  expect(current(main[0].end, main)).toBe(main[1]);
  for (const item of main) {
    const sub = children(item);
    expect(sub[0].start).toBe(item.start);
    expect(sub[8].end).toBeCloseTo(item.end, 1);
  }
});

test('a moonrise on the previous evening cannot hide a late moonrise', () => {
  const site = { name: 'Test', lat: 0, lon: 0, zone: 'UTC' };
  const result = calendar(Date.UTC(2025, 0, 21, 12), site, defaults);
  assert(typeof result.times.Moonrise === 'number' && typeof result.times.Sunset === 'number');
  expect(new Date(result.times.Moonrise).toISOString()).toMatch(/^2025-01-21T23:55/);
  expect(result.horas).toHaveLength(24);
  expect(result.horas[0][0]).toBe('Mars');
  expect(result.horas[11][2]).toBeCloseTo(result.times.Sunset, 1);
  expect(calendar(Date.UTC(2024, 3, 9), site, defaults).month).toBe('Chaitra');
});

test('Sunday schedules span sunrise, sunset and the following early morning', async () => {
  const { choghadiya, kalaChakra, activeHours, shiftDate } = await import('../../../src/astrology/calendar');
  const site = { name: 'Test', lat: 0, lon: 0, zone: 'UTC' };
  const noon = Date.UTC(2025, 0, 5, 12);
  const result = calendar(noon, site, defaults);
  const windows = choghadiya(result.horas);
  expect(windows).toHaveLength(16);
  expect(windows[0][0]).toBe('Udveg');
  expect(windows[8][0]).toBe('Shubh');
  assert(typeof result.times.Sunset === 'number');
  expect(windows[8][1]).toBeCloseTo(result.times.Sunset, 1);
  const cycle = kalaChakra(result.horas);
  expect(cycle.map(([name]) => name)).toEqual([
    'Sun',
    'Mars',
    'Jupiter',
    'Mercury',
    'Venus',
    'Saturn',
    'Moon',
    'Rahu',
    'Venus',
    'Saturn',
    'Moon',
    'Rahu',
    'Sun',
    'Mars',
    'Jupiter',
    'Mercury',
  ]);
  expect(kalaChakra([])).toEqual([]);
  expect(kalaChakra(result.horas.slice(0, 12))).toEqual(cycle.slice(0, 8));
  expect(activeHours(result.times.Sunset - 1, site, defaults, result).kala).toEqual(cycle[7]);
  expect(activeHours(result.times.Sunset, site, defaults, result).kala).toEqual(cycle[8]);
  const morning = noon + 14 * 3600000;
  expect(activeHours(morning, site, defaults, calendar(morning, site, defaults)).hora).toBeDefined();
  expect(activeHours(morning, site, defaults, calendar(morning, site, defaults)).kala).toEqual(
    cycle.find(([, a, b]) => a <= morning && morning < b),
  );
  expect(shiftDate('2024-01-31', 1, 'month')).toBe('2024-02-29');
  expect(shiftDate('2024-02-29', 1, 'year')).toBe('2025-02-28');
});
