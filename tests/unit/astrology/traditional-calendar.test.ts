import { expect, test } from 'vitest';
import { kaliDays, meanElements, makaranda, bijaOptions } from '../../../src/astrology/makaranda';
import { limbNames, limbs } from '../../../src/astrology/calendar';
import { planets, difference, norm, day } from '../../../src/astrology/sky';
import { almanacEndings, darbhangaPositions } from '../../../src/astrology/panchangaChecks';
import {
  printedEnding,
  printedClock,
  printedInstant,
  printedLongitude,
  compareEnding,
  comparePosition,
  distinctCorrections,
} from '../../../src/astrology/printedEntry';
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
test('sixteen almanac transitions keep their event identity and signed differences', () => {
  const rows = almanacEndings('Tables', 'Burgess');
  expect(rows).toHaveLength(16);
  expect(rows[1].reference).toBe(Date.parse('2025-01-30T08:35:00+05:30'));
  expect(rows[2]).toMatchObject({ name: 'Vyatipata', reference: Date.parse('2025-01-30T20:22:36+05:30') });
  expect(rows[3]).toMatchObject({ name: 'Bava', reference: Date.parse('2025-01-30T17:31:24+05:30') });
  expect(rows[6]).toMatchObject({
    name: 'Shukla Ashtami',
    reference: Date.parse('2025-02-06T02:48:00+05:30'),
  });
  expect(rows[8]).toMatchObject({ name: 'Shukla', reference: Date.parse('2025-02-05T23:44:36+05:30') });
  expect(rows[9]).toMatchObject({ name: 'Vishti', reference: Date.parse('2025-02-05T15:56:36+05:30') });
  expect(rows[11].reference).toBe(Date.parse('2026-07-30T18:08:24+05:30'));
  for (const row of rows) {
    expect(row.name).toBe(row.expected);
    expect(row.offset).toBeLessThan(row.date === '2025-02-05' ? -1 : -4);
    expect(row.offset).toBeGreaterThan(-22);
    expect(traditionalLimbs(row.end - 1000, 'Tables', 'Burgess')[row.key]).toBe(row.expected);
    expect(traditionalLimbs(row.end, 'Tables', 'Burgess')[row.key]).not.toBe(row.expected);
  }
  expect(almanacEndings('Tables', 'Original')[0].offset).toBeGreaterThan(3);
});
test('IST clock and elapsed time agree across a year boundary and beyond 60 ghatis', () => {
  const date = '2025-12-31';
  const clock = printedEnding(date, '06:00', { clock: '06:24:24', nextDay: true });
  expect(clock?.reference).toBe(Date.UTC(2026, 0, 1, 0, 54, 24));
  expect(printedEnding(date, '06:00', { ghati: 61, pala: 1 })).toEqual(clock);
  expect(printedClock(Date.UTC(2026, 0, 1, 0, 54, 24), date)).toBe('06:24:24 +1');
  expect(printedInstant('2024-02-29', '12:00')).toBe(Date.UTC(2024, 1, 29, 6, 30));
  expect(printedInstant('2025-02-29', '12:00')).toBeUndefined();
  expect(printedInstant('2025-01-30', '24:00')).toBeUndefined();
  expect(printedEnding(date, '06:00', { clock: '01:00' })).toBeUndefined();
  for (const [ghati, pala] of [
    [-1, 0],
    [0, 60],
    [5.5, 0],
    [120, 0],
    [0, NaN],
  ])
    expect(printedEnding(date, '06:00', { ghati, pala })).toBeUndefined();
});

test('different events never produce a time difference', () => {
  const entry = printedEnding('2025-01-30', '06:37', { ghati: 34, pala: 24 });
  if (!entry) throw new Error('Missing example');
  expect(compareEnding(entry, 'Yoga', 'Priti', 'Tables', 'Original')).toMatchObject({
    name: 'Vyatipata',
    offset: null,
  });
});

test('printed signs start at Aries and position differences take the short path across zero', () => {
  expect(printedLongitude(11, 29, 59, 59)).toBeCloseTo(360 - 1 / 3600);
  for (const args of [
    [-1, 0, 0, 0],
    [12, 0, 0, 0],
    [1, 30, 0, 0],
    [0, 0, 60, 0],
    [0, 0, 0, 60],
    [0, 0, 0, NaN],
  ] as const)
    expect(printedLongitude(args[0], args[1], args[2], args[3])).toBeUndefined();
  const venus = comparePosition(Date.parse('2025-01-31T00:00:00+05:30'), 5, 0, 'Tables', 'Mercury +16');
  expect(venus.offset).toBeCloseTo((venus.computed - 360) * 60);
});

test('printed names cover the full cycle and match the calculation order', () => {
  for (const key of ['Tithi', 'Nakshatra', 'Yoga', 'Karana'] as const) {
    const names = new Set(Array.from({ length: 360 }, (_, n) => limbs(0, n)[key]));
    expect([...names]).toEqual(limbNames[key]);
  }
  expect(limbNames.Tithi[14]).toBe('Shukla Purnima');
  expect(limbNames.Tithi[29]).toBe('Krishna Amavasya');
});

test('the compact comparison covers every distinct correction without duplicate rows', () => {
  const at = Date.UTC(2025, 0, 30);
  const all = distinctCorrections('Mercury');
  expect(all).toHaveLength(6);
  expect(distinctCorrections()).toHaveLength(4);
  for (const [i, body] of planets.entries()) {
    const compact = distinctCorrections(body);
    const calculate = ({ method, bija }: (typeof all)[number]) =>
      comparePosition(at, i, 0, method, bija).computed;
    expect(new Set(compact.map(calculate))).toEqual(new Set(all.map(calculate)));
    expect(compact).toHaveLength([2, 4, 2, 6, 4, 4, 4, 2, 2][i]);
  }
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
