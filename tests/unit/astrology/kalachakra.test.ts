import { expect, test } from 'vitest';
import { kalachakra } from '../../../src/astrology/kalachakra';
test('Rohini quarter two leaves 4.75 Scorpio years and continues into the next quarter', () => {
  const k = kalachakra(45 + 50 / 60);
  expect(k.span).toBe(83);
  expect(k.deha).toBe(6);
  expect(k.jeeva).toBe(5);
  expect(k.rows.map((x) => x.lord)).toEqual([7, 6, 5, 4, 3, 2, 1, 0, 8]);
  expect(k.rows[0].last).toBeCloseTo(4.75);
  const nested = k.children(k.rows[1]);
  expect(nested[0].lord).toBe(6);
  expect(nested.at(-1)?.last).toBe(k.rows[1].last);
});
test('all quarters start from a valid period and nine subperiods conserve each span', () => {
  for (let p = 0; p < 108; p++) {
    const k = kalachakra(((p + 0.5) * 360) / 108);
    expect(k.rows[0].first).toBeLessThanOrEqual(0.000001);
    expect(k.rows[0].last).toBeGreaterThan(0);
    for (const r of k.rows) {
      const sub = k.children(r);
      expect(sub).toHaveLength(9);
      expect(sub[0].first).toBe(r.first);
      expect(sub[8].last).toBe(r.last);
    }
  }
});
