import { expect, test } from 'vitest';
import { calendar } from '../../../src/astrology/calendar';
import { defaults } from '../../../src/astrology/sky';
import { gowri, panchaka } from '../../../src/astrology/regional';
import { searchWindows } from '../../../src/astrology/windows';
const site = { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' };
const hours = calendar(Date.UTC(2025, 5, 9, 6), site, defaults).horas;
test('Monday separates the daylight and night Gowri orders', () => {
  const slots = gowri(hours);
  expect(slots[0][0]).toBe('Amirdha');
  expect(slots[1][0]).toBe('Visham');
  expect(slots[8]).toEqual(['Sugam', hours[12][1], expect.any(Number)]);
  expect(slots[15][2]).toBeCloseTo(hours[23][2], -1);
  expect(gowri([])).toEqual([]);
});
test('Delhi Monday Panchaka changes at Lagna and lunar boundaries', () => {
  const rows = panchaka(hours, site, defaults);
  expect(rows.slice(0, 5).map((x) => x.name)).toEqual(['Chora', 'Rahita', 'Roga', 'Rahita', 'Mrityu']);
  expect(Math.abs(rows[2].to - Date.UTC(2025, 5, 9, 4, 5))).toBeLessThan(180000);
  const { windows } = searchWindows({
    start: '2025-06-09',
    end: '2025-06-09',
    site,
    settings: defaults,
    regional: 'Both',
  });
  expect(windows.length).toBeGreaterThan(0);
  for (const w of windows) {
    expect(rows.some((r) => r.name === 'Rahita' && w.from >= r.from && w.to <= r.to)).toBe(true);
    expect(w.regional).not.toMatch(/Rogam|Soram|Visham/);
  }
});
