import { expect, test } from 'vitest';
import { points, sphutas } from '../../../src/astrology/points';
import { cautions } from '../../../src/astrology/prashna';
import { sky } from '../../../src/astrology/sky';

test('check the last star and last ninth of each water sign separately', () => {
  for (const end of [120, 240, 360]) {
    const read = (t: number) =>
      cautions({ Trisphuta: t }, 'Mandi')
        .slice(0, 2)
        .map((r) => r[1]);
    expect(read(end - 4)).toEqual(['Match', 'No match']);
    expect(read(end - 10 / 3)).toEqual(['Match', 'Match']);
    expect(read(end % 360)).toEqual(['No match', 'No match']);
  }
});
test('Prasna Marga 6.46 separates Mandi from Gulika, with optional birth star', () => {
  const v = sphutas(10, 45, 5, 10, 90);
  expect(v).toEqual({ 'Prana sphuta': 60, 'Deha sphuta': 130, 'Mrityu sphuta': 115, Trisphuta: 25 });
  expect(cautions(v, 'Mandi', 8).map((r) => r[1])).toEqual([
    'No match',
    'No match',
    'Match',
    'Match',
    'Match',
  ]);
  expect(cautions(v, 'Mandi', 0)[3][1]).toBe('No match');
  expect(cautions(v, 'Mandi')[3][3]).toBe('Needs birth star');
  expect(cautions(v, 'Mandi')[4][3]).toMatch(/^Deha/);
  expect(cautions(sphutas(10, 45, 5, 10), 'Gulika')[4][3]).toMatch(/^Mrityu/);
  expect(cautions(sphutas(0, 0, 0, 0), 'Gulika')[4][1]).toBe('No match');
});
test('missing solar events withhold every dependent check and list missing inputs', () => {
  const data = sky(Date.UTC(2024, 5, 21, 12), { name: 'Test', zone: 'UTC', lat: 80, lon: 0 });
  const rows = cautions(points(data), 'Mandi');
  expect(rows.every((r) => r[1] === 'Unavailable')).toBe(true);
  expect(rows[3][3]).toBe('Needs Gulika and birth star');
  expect(rows[4][3]).toBe('Needs Gulika and Mandi');
  expect(cautions(points(data, '06:00 civil'), 'Gulika', 0).every((r) => r[1] !== 'Unavailable')).toBe(true);
});
