import { expect, test } from 'vitest';
import { monthTable } from '../../../src/astrology/month';
import { defaults } from '../../../src/astrology/sky';
const input = {
  settings: defaults,
  month: '2024-02',
  site: { name: 'Test', zone: 'Asia/Kolkata', lat: 28, lon: 77 },
};
test('monthly tables use local days and keep directed partial aspects', () => {
  expect(monthTable({ ...input, view: 'Ephemeris' }).rows).toHaveLength(29);
  expect(monthTable({ ...input, view: 'Hora ends' }).rows).toHaveLength(29 * 24);
  const events = monthTable({ ...input, view: 'Exact transits' }).rows;
  expect(events.some((r) => r[2].includes('210° · H8'))).toBe(true);
  expect(events.filter((r) => r[1] === 'Moon' && r[2].startsWith('Sign')).length).toBeGreaterThan(10);
});
