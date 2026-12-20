import { test, expect } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import {
  planetaryPeriods,
  planetarySystems,
  tithiStart,
  moolaSeeds,
  moolaYears,
} from '../../../src/astrology/planetaryPeriods';
const s = sky(Date.UTC(2000, 0, 1), { zone: 'UTC', name: 'Test', lat: 21, lon: 80 });
test('every lunar day uses the right fortnight and boundary, including full and new Moon', () => {
  const lords = Array.from({ length: 30 }, (_, k) => tithiStart(12 * k).lord);
  expect(lords).toEqual([
    0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 7,
  ]);
  expect(tithiStart(-6)).toEqual({ number: 30, lord: 7, used: 0.5 });
  for (const name of ['Tithi Ashtottari', 'Tithi Yogini']) {
    const chart = { ...s, longitudes: [0, 318, ...s.longitudes.slice(2)] };
    const r = planetaryPeriods(chart, name, 0);
    expect(r.rows[0].lord).toBe(3);
    expect(r.rows[0].last).toBe(-r.rows[0].first);
  }
});
test('all planetary schedules cover their cycle and nest at all six levels', () => {
  for (const sys of planetarySystems) {
    const x = planetaryPeriods(s, sys, 312);
    expect(x.rows.at(-1)?.last).toBeGreaterThanOrEqual(x.total - 1e-9);
    let a = x.rows;
    for (let i = 0; i < 6; i++) {
      expect(a.every((p, k) => p.first < p.last && (!k || p.first === a[k - 1].last))).toBe(true);
      const p = a[0],
        next = x.children(p, i);
      expect(x.label(p, i)).toBeTruthy();
      expect(next[0].first).toBe(p.first);
      expect(next.at(-1)?.last).toBe(p.last);
      a = next;
    }
  }
});
test('Rasi-Bhukta changes from planetary lords to twelve sign subdivisions', () => {
  const x = planetaryPeriods(s, 'Rasi-Bhukta Vimshottari', 0);
  const first = x.rows[0],
    sub = x.children(first, 0);
  expect(x.label(first, 0)).toBe('Ketu');
  expect(sub[0].lord).toBe(Math.floor(s.longitudes[8] / 30));
  expect(x.reference(sub[1], 1)).toBe(sub[1].lord);
  expect(new Set(sub.map((r) => r.lord)).size).toBe(12);
});
test('Moola preserves the full 120 years in each reference option', () => {
  expect(moolaYears(1, 1)).toBe(10);
  for (const seed of moolaSeeds) {
    const x = planetaryPeriods(s, 'Moola', 0, false, seed);
    expect(x.total).toBe(120);
    expect(new Set(x.rows.slice(0, 9).map((v) => v.lord)).size).toBe(9);
  }
});
