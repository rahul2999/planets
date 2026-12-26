import { test, expect } from 'vitest';
import { moonStrength, rangeDays, searchWindows } from '../../../src/astrology/windows';
import { defaults } from '../../../src/astrology/sky';

test('Muhurta search keeps ordered windows through a daylight saving change', () => {
  const { windows: list } = searchWindows({
    start: '2024-03-08',
    end: '2024-03-14',
    site: { name: 'Test', lat: 40.7, lon: -74, zone: 'America/New_York' },
    settings: defaults,
    natalMoon: 0,
  });
  expect(list.length).toBe(7 * 32);
  expect(list.some((w) => w.avoid)).toBe(true);
  expect(list.every((w) => w.personal?.tara && w.to > w.from)).toBe(true);
  expect(list[list.length - 1].to - list[0].from).toBeCloseTo(7 * 86400000, -7);
});
test('Muhurta ranges count civil dates inclusively and reject invalid or overlong searches', () => {
  expect(rangeDays('2024-02-28', '2024-03-01')).toBe(3);
  expect(rangeDays('2024-01-01', '2024-03-30')).toBe(90);
  for (const end of ['', '2023-12-31', '2024-02-30', '2024-03-31'])
    expect(rangeDays('2024-01-01', end)).toBe(0);
  const { windows, missing } = searchWindows({
    start: '2025-06-21',
    end: '2025-06-21',
    site: { name: 'Test', lat: 78, lon: 16, zone: 'Europe/Oslo' },
    settings: defaults,
  });
  expect(missing).toEqual(['2025-06-21']);
  expect(windows).toHaveLength(0);
});
test('personal Moon filters count inclusively across Pisces and Revati', () => {
  expect(moonStrength(359, 1)).toMatchObject({
    group: 2,
    tara: 'Sampat',
    taraMatch: true,
    chandra: 2,
    chandraMatch: false,
  });
  expect(moonStrength(359, 359)).toMatchObject({
    group: 1,
    taraMatch: false,
    chandra: 1,
    chandraMatch: true,
  });
  const signs = Array.from({ length: 12 }, (_, i) => moonStrength(0, i * 30 + 1));
  expect(signs.filter((x) => x.chandraMatch).map((x) => x.chandra)).toEqual([1, 3, 6, 7, 10, 11]);
  const stars = Array.from({ length: 9 }, (_, i) => moonStrength(0, (i * 360) / 27 + 1));
  expect(stars.filter((x) => x.taraMatch).map((x) => x.group)).toEqual([2, 4, 6, 8, 9]);
});
