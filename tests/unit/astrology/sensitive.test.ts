import { assert, expect, test } from 'vitest';
import { bhriguBindu, gandanta, pushkaraBhaga, pushkaraNavamsha } from '../../../src/astrology/sensitive';
import { sensitiveCrossings } from '../../../src/astrology/zoneVisits';
import { day, defaults, longitudeAt, difference } from '../../../src/astrology/sky';

test('forward Rahu arc, zodiac seam and distinct Pushkara boundaries', () => {
  expect(bhriguBindu(10, 350)).toBe(0);
  expect(bhriguBindu(350, 10)).toBe(180);
  expect([359.1999, 359.2, 0, 0.8].map(gandanta)).toEqual([false, true, true, false]);
  expect([20, 21, 43, 83, 96].map(pushkaraBhaga)).toEqual([true, false, true, true, true]);
  expect([20, 23.34, 37, 77, 90, 94].map(pushkaraNavamsha)).toEqual([true, false, true, true, true, false]);
});

test('Sun enters and exits zones at independent Moshier/Lahiri reference times', () => {
  const rows = sensitiveCrossings(
    { start: Date.UTC(2024, 3, 10), days: 31, settings: defaults, planet: 'Sun' },
    0,
  );
  const find = (label: string) => rows.find((r) => r.kind === label);
  const gandanta = find('Gandanta'),
    bhaga = find('Pushkara Bhaga'),
    ninth = find('Pushkara Navamsha');
  assert(gandanta?.until && bhaga?.until && ninth?.until);
  const pairs = [
    [gandanta.at, Date.UTC(2024, 3, 12, 19, 59, 14)],
    [gandanta.until, Date.UTC(2024, 3, 14, 11, 10, 10)],
    [bhaga.at, Date.UTC(2024, 4, 4, 4, 15, 8)],
    [bhaga.until, Date.UTC(2024, 4, 5, 5, 0, 47)],
    [ninth.until, Date.UTC(2024, 4, 7, 14, 49, 54)],
  ];
  for (const [actual, expected] of pairs) expect(Math.abs(actual - expected) / 60000).toBeLessThan(5);
  expect(bhaga.at).toBe(ninth.at);
  const hit = find('Bhrigu Bindu');
  assert(hit);
  expect(Math.abs(difference(longitudeAt(hit.at, 0, defaults), 0))).toBeLessThan(0.00001);
  const start = Date.UTC(2024, 3, 13);
  expect(sensitiveCrossings({ start, days: 1, planet: 'Sun', settings: defaults }, 90)[0]).toMatchObject({
    active: true,
    continues: true,
    at: start,
    until: start + day,
  });
});

test('both lunar conventions find complete intervals within a single six-hour step', () => {
  const start = Date.UTC(2025, 0, 1);
  const rows = sensitiveCrossings({ start, days: 31, planet: 'Moon', settings: defaults }, 10);
  for (const kind of ['Lunar Bhaga', 'Pushkara Bhaga']) {
    const hits = rows.filter((r) => r.kind === kind);
    expect(hits.length).toBeGreaterThanOrEqual(12);
    expect(
      hits.some(
        (r) =>
          r.until && Math.floor(((r.at - start) * 4) / day) === Math.floor(((r.until - start) * 4) / day),
      ),
    ).toBe(true);
  }
});
