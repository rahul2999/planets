import { expect, test } from 'vitest';
import { kaliDays, meanElements, makaranda, bijaOptions } from '../../../src/astrology/makaranda';
import { difference, norm, day } from '../../../src/astrology/sky';
import { almanacEndings, darbhangaPositions } from '../../../src/astrology/panchangaChecks';
import { traditionalEnd, traditionalLimbs } from '../../../src/astrology/traditionalCalendar';

const dms = (d: number, m: number, s: number) => d + m / 60 + s / 3600;
test('ten uncorrected elements agree with the Positional Astronomy Centre on 22 March 2026 at 05:30 IST', () => {
  const { raw, apogees, ketu } = meanElements(kaliDays(Date.UTC(2026, 2, 22)));
  // The PAC prints perigees and uses Shighrocca for the inner planets.
  const actual = [...raw, norm(ketu + 180), norm(apogees[0] + 180), norm(apogees[1] + 180)];
  const expected = [
    dms(334, 55, 55.74),
    dms(17, 40, 39.64),
    dms(308, 8, 37.8),
    dms(184, 48, 4.79),
    dms(90, 52, 52.68),
    dms(29, 23, 48.06),
    dms(340, 19, 39.5),
    dms(317, 39, 44.32),
    dms(257, 17, 43.47),
    dms(51, 53, 56.02),
  ];
  for (const [i, v] of expected.entries()) expect(Math.abs(difference(actual[i], v)) * 3600).toBeLessThan(3);
});
test('Bija uses signed revolutions, retrograde nodes and the alternate Mercury sign only', () => {
  const n = 1577917828 / 360;
  const plain = meanElements(n),
    b = meanElements(n, 'Burgess'),
    j = meanElements(n, 'Mercury +16');
  const changes = (values: number[]) => values.map((v, i) => Math.round(difference(v, plain.raw[i])));
  expect(changes(b.raw)).toEqual([0, 0, 0, -16, -8, -12, 12]);
  expect(changes(j.raw)).toEqual([0, 0, 0, 16, -8, -12, 12]);
  expect(difference(b.apogees[1], plain.apogees[1])).toBeCloseTo(-4);
  expect(difference(b.ketu, plain.ketu)).toBeCloseTo(-4);
  for (const option of bijaOptions) {
    const a = makaranda(n, 'Tables', option);
    expect(norm(a.longitudes[7] - a.longitudes[8])).toBeCloseTo(180);
  }
});
test('compare end-of-day positions against separate Darbhanga rows', () => {
  const rows = darbhangaPositions('Tables', 'Mercury +16');
  expect(rows.map((x) => x.name)).toEqual(['Sun', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Ketu']);
  expect(rows.every((x) => Math.abs(x.offset) < 5)).toBe(true);
  expect(darbhangaPositions('Tables', 'Burgess')[2].offset).toBeLessThan(-210);
  // Independent row for Magha Shukla Tritiya, 1 Feb 2025. Midnight ending that day.
  const { longitudes } = makaranda(
    kaliDays(Date.parse('2025-02-02T00:00:00+05:30')),
    'Tables',
    'Mercury +16',
  );
  const printed = [
    dms(86, 28, 26),
    dms(288, 4, 9),
    dms(47, 35, 58),
    dms(331, 45, 56),
    dms(320, 33, 35),
    dms(157, 50, 55),
  ];
  for (const [k, i] of [2, 3, 4, 5, 6, 8].entries())
    expect(Math.abs(difference(longitudes[i], printed[k])) * 60).toBeLessThan(6);
});
test('ten almanac transitions keep their event identity and signed differences', () => {
  const rows = almanacEndings('Tables', 'Burgess');
  expect(rows).toHaveLength(10);
  expect(rows[1].reference).toBe(Date.parse('2025-01-30T08:35:00+05:30'));
  expect(rows[5].reference).toBe(Date.parse('2026-07-30T18:08:24+05:30'));
  for (const row of rows) {
    expect(row.name).toBe(row.expected);
    expect(row.offset).toBeLessThan(-4);
    expect(row.offset).toBeGreaterThan(-22);
    expect(traditionalLimbs(row.end - 1000, 'Tables', 'Burgess')[row.key]).toBe(row.expected);
    expect(traditionalLimbs(row.end, 'Tables', 'Burgess')[row.key]).not.toBe(row.expected);
  }
  expect(almanacEndings('Tables', 'Original')[0].offset).toBeGreaterThan(3);
});
test('all four transitions advance at boundaries, including across midnight', () => {
  const at = Date.UTC(2000, 0, 1, 23, 59);
  for (const key of ['Tithi', 'Nakshatra', 'Yoga', 'Karana'] as const) {
    const first = traditionalEnd(at, key, 'Epicycles', 'Original');
    expect(first.end).toBeGreaterThan(at);
    expect(first.end - at).toBeLessThan(2 * day);
    const second = traditionalEnd(first.end, key, 'Epicycles', 'Original');
    expect(second.name).not.toBe(first.name);
    expect(second.end).toBeGreaterThan(first.end);
  }
});
