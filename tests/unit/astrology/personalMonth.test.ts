import { expect, test } from 'vitest';
import { personalMonth } from '../../../src/astrology/personalMonth';
import { sky, day } from '../../../src/astrology/sky';
import { children, dasha } from '../../../src/astrology/timing';
import { localClock } from '../../../src/locations/step';

const data = sky(Date.UTC(2000, 0, 1, 12), { name: 'Example', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' });
test('a global eclipse peak and a sign change move to the right local date', () => {
  const april = (zone: string) => personalMonth({ data, month: '2024-04', zone });
  const west = april('America/Los_Angeles'),
    east = april('Asia/Tokyo');
  const peak = west[7].events.find((e) => e.group === 'Eclipse');
  expect(peak?.label).toContain('Solar');
  expect(Math.abs((peak?.at ?? 0) - Date.UTC(2024, 3, 8, 18, 17, 15))).toBeLessThan(120000);
  expect(east[8].events).toContainEqual(peak);
  expect(west[12].events.some((e) => e.label === 'Sun · Enters Aries')).toBe(true);
  expect(east[13].events.some((e) => e.label === 'Sun · Enters Aries')).toBe(true);
  expect(
    west.every(
      (d) =>
        d.scores.length === 7 &&
        d.events.every((e) => localClock(e.at, 'America/Los_Angeles').date === d.date),
    ),
  ).toBe(true);
});
test('calendar days use actual local noon and retain period changes', () => {
  const zone = 'America/New_York';
  const march = personalMonth({ data, zone, month: '2025-03' });
  expect(march.length).toBe(31);
  expect(march[8].noon - march[7].noon).toBe(day - 3600000);
  const target = children(dasha(data.at, data.longitudes[1])[1])[2];
  const date = localClock(target.start, zone).date;
  const rows = personalMonth({ data, zone, month: date.slice(0, 7) });
  expect(
    rows.find((d) => d.date === date)?.events.some((e) => e.group === 'Dasha' && e.at === target.start),
  ).toBe(true);
});
