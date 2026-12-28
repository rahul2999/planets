import { expect, test } from 'vitest';
import { dayPlan } from '../../../src/astrology/dayPlan';
import { defaults } from '../../../src/astrology/sky';
import { resolveWall } from '../../../src/locations/time';
const site = { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' };
test('Delhi on 9 June 2025 matches the published Lagna and Rahu windows', () => {
  const at = (t: string) => resolveWall('2025-06-09', t, site.zone)[0];
  const p = dayPlan(at('12:00'), site, defaults);
  expect(p?.lagna[1][0]).toBe('Gemini');
  expect(Math.abs((p?.lagna[1][1] ?? 0) - at('05:50'))).toBeLessThan(120000);
  expect(Math.abs((p?.lagna[1][2] ?? 0) - at('08:05'))).toBeLessThan(120000);
  expect(p?.rows.find((r) => r.from <= at('08:00') && at('08:00') < r.to)?.excluded).toContain('Rahu Kalam');
  expect(p?.rows.find((r) => r.from <= at('12:00') && at('12:00') < r.to)?.tags).toContain('Abhijit');
  expect(new Set(p?.rows.map((r) => r.muhurta)).size).toBe(30);
});
test('before dawn stays on the preceding sunrise through both clock changes', () => {
  const ny = { ...site, lat: 40.7, lon: -74, zone: 'America/New_York' };
  for (const d of ['2024-03-10', '2024-11-03']) {
    const ms = resolveWall(d, '03:10', ny.zone)[0];
    const p = dayPlan(ms, ny, defaults);
    expect(p?.weekday).toBe(6);
    expect(p?.rows.filter((r) => r.from <= ms && ms < r.to)).toHaveLength(1);
    expect(p?.rows.every((r, i, a) => r.to > r.from && (!i || r.from === a[i - 1].to))).toBe(true);
  }
  expect(dayPlan(Date.UTC(2025, 5, 21), { ...ny, lat: 78, zone: 'Europe/Oslo' }, defaults)).toBeUndefined();
});
