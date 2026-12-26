import { test, expect } from 'vitest';
import { birthChanges, candidatePeriods } from '../../../src/astrology/birthTimes';
import { sky, defaults } from '../../../src/astrology/sky';
import { chartFor } from '../../../src/astrology/varga';
import { signs } from '../../../src/astrology/chart';
import { birthWindow } from '../../../src/locations/time';
const site = { name: 'Test', zone: 'America/New_York', lat: 40.7, lon: -74 };
test('uncertain birth timeline follows the entire repeated day and checks both sides of each crossing', () => {
  const bounds = birthWindow({ date: '2024-11-03', time: '', end: '', precision: 'Unknown' }, site);
  expect(bounds.end - bounds.start).toBe(25 * 3600000 - 1000);
  const settings = { ...defaults, topocentric: true };
  const list = birthChanges({ ...bounds, site, settings });
  expect(list.filter((x) => x.point === 'D1 Lagna').length).toBeGreaterThanOrEqual(12);
  expect(list.some((x) => x.point === 'Moon Pada')).toBe(true);
  for (const [i, row] of list.entries()) {
    expect(row.at).toBeGreaterThanOrEqual(list[i - 1]?.at ?? bounds.start);
    expect(row.at).toBeLessThanOrEqual(bounds.end);
    if (row.point.endsWith('Lagna')) {
      const sign = (at: number) =>
        signs[chartFor(sky(at, site, settings), row.point === 'D1 Lagna' ? 'D1' : 'D9').ascendant];
      expect(sign(row.at - 1000)).toBe(row.before);
      expect(sign(row.at)).toBe(row.after);
    }
  }
  const at = list[0].at;
  expect(birthChanges({ start: at - 1000, end: at, site, settings })).toContainEqual(list[0]);
  expect(birthChanges({ start: at, end: at + 1000, site, settings })).toHaveLength(0);
});
test('candidate periods exclude events before birth and invalid search ranges', () => {
  const at = Date.UTC(2000, 0, 1),
    s = sky(at, site);
  expect(candidatePeriods(s, at - 1)).toBe('Before birth');
  expect(candidatePeriods(s, at)).toMatch(/\w+ \/ \w+/);
  expect(() => birthChanges({ start: at, end: at + 28 * 3600000, site })).toThrow();
});
