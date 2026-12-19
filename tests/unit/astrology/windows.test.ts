import { test, expect } from 'vitest';
import { weekWindows } from '../../../src/astrology/windows';
import { defaults } from '../../../src/astrology/sky';

test('Muhurta search keeps ordered windows through a daylight saving change', () => {
  const list = weekWindows(
    '2024-03-08',
    { name: 'Test', lat: 40.7, lon: -74, zone: 'America/New_York' },
    defaults,
    0,
  );
  expect(list.length).toBe(7 * 32);
  expect(list.some((w) => w.avoid)).toBe(true);
  expect(list.every((w) => w.tara && w.to > w.from)).toBe(true);
  expect(list[list.length - 1].to - list[0].from).toBeCloseTo(7 * 86400000, -7);
});
