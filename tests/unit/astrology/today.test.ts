import { test, expect } from 'vitest';
import { dailyPins, periodPins, upcomingPhases } from '../../../src/astrology/today';
import { day, sky } from '../../../src/astrology/sky';
import { isLayout, preset } from '../../../src/features/charts/layout';
import { backupInfo } from '../../../src/features/library/library';

const at = Date.UTC(2024, 3, 8, 12);
const s = sky(at - day * 365, { lat: 51.5, lon: 0, zone: 'Europe/London', name: 'Test' });
test('Moon phases agree with USNO to two minutes and roll forward', () => {
  const events = upcomingPhases(at);
  expect(events.map((e) => e.name)).toEqual(['New Moon', 'Full Moon']);
  for (const [i, instant] of [Date.UTC(2024, 3, 8, 18, 21), Date.UTC(2024, 3, 23, 23, 49)].entries()) {
    expect(Math.abs(instant - events[i].at)).toBeLessThan(120000);
  }
  expect(upcomingPhases(at + day)[0].name).toBe('Full Moon');
});
test('pin Monday’s second daylight eighth in the chart zone and handle missing polar crossings', () => {
  const { rahu, sunrise, sunset } = dailyPins(s, at);
  if (!rahu || !sunrise || !sunset) throw Error('Missing daytime window');
  expect(rahu[1]).toBeCloseTo(sunrise + (sunset - sunrise) / 8);
  expect(rahu[2]).toBeCloseTo(sunrise + (sunset - sunrise) / 4);
  expect(dailyPins({ ...s, site: { ...s.site, lat: 80 } }, Date.UTC(2024, 5, 21)).rahu).toBeUndefined();
  expect(periodPins(s, at)).toHaveLength(2);
  expect(periodPins(s, s.at - 1)).toEqual([]);
});
test('layout pins survive a backup and are validated even on import', () => {
  const legacy = preset('Essentials');
  expect(isLayout(legacy)).toBe(true);
  const read = (pins: unknown) =>
    backupInfo(JSON.stringify({ layouts: [{ ...legacy, pins }] })).layouts[0].pins;
  expect(read(['Current periods', 'Chart shortcuts'])).toEqual(['Current periods', 'Chart shortcuts']);
  for (const bad of [null, 'x', ['x'], ['Daily timings', 'Daily timings']]) expect(() => read(bad)).toThrow();
});
