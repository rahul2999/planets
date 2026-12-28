import { expect, test } from 'vitest';
import { sweep, padaCrossings } from '../../../src/astrology/crossings';
import { day, defaults, longitudeAt, mansion, norm } from '../../../src/astrology/sky';

test('Mercury revisits Uttara Bhadrapada across both stations', () => {
  const rows = padaCrossings({
    start: Date.UTC(2025, 2, 1),
    days: 60,
    settings: defaults,
    planet: 'Mercury',
  });
  const hits = rows.filter((r) => r.star === 'Uttara Bhadrapada' && /3 → 4|4 → 3/.test(r.label));
  expect(hits.map((r) => r.pada)).toEqual([4, 3, 4]);
  // Independent Moshier/Lahiri crossings of 343°20′, UTC.
  const reference = [
    Date.UTC(2025, 2, 9, 22, 38, 6),
    Date.UTC(2025, 2, 20, 21, 50, 53),
    Date.UTC(2025, 3, 24, 13, 43, 44),
  ];
  for (const [i, hit] of hits.entries()) expect(Math.abs(hit.at - reference[i])).toBeLessThan(120000);
  // Published 2025 Budha Pada Gochar times in Redmond (UTC−7).
  // Compare longitude because a slow planet amplifies small angular differences.
  for (const t of [
    Date.UTC(2025, 2, 9, 22, 49),
    Date.UTC(2025, 2, 20, 21, 35),
    Date.UTC(2025, 3, 24, 13, 51),
  ]) {
    expect(Math.abs(longitudeAt(t, 3, defaults) - 1030 / 3) * 60).toBeLessThan(1);
  }
});

test('a fast Moon never skips a Pada and the event opens the entering quarter', () => {
  const events = padaCrossings({ start: Date.UTC(2024, 3, 1), days: 31, settings: defaults, planet: 'Moon' });
  expect(events.length).toBeGreaterThan(108);
  expect(events.some((e) => e.label.startsWith('Revati 4 → Ashwini 1'))).toBe(true);
  for (const e of events) {
    const star = mansion(longitudeAt(e.at, 1, defaults));
    expect([star.name, star.pada]).toEqual([e.star, e.pada]);
    const previous = mansion(longitudeAt(e.at - 1000, 1, defaults));
    expect(previous.pada).toBe(((e.pada + 2) % 4) + 1);
  }
});

test('a sweep keeps both boundaries through zero and counts shared endpoints once', () => {
  for (const direction of [1, -1]) {
    const events: number[] = [];
    sweep(
      0,
      day / 2,
      (t) => norm(direction * ((t / day) * 8 - 2)),
      [359, 0, 1],
      (at) => events.push(at),
    );
    expect(events.sort((a, b) => a - b).map((t) => Math.round((t / day) * 8))).toEqual([1, 2, 3]);
  }
});
