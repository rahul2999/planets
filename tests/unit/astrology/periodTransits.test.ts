import { test, expect } from 'vitest';
import { periodTransits, slowBodies, firstTransit, endTransit } from '../../../src/astrology/periodTransits';
import { longitudeAt, day, defaults } from '../../../src/astrology/sky';
import { house, signOf } from '../../../src/astrology/placements';
const from = Date.UTC(2020, 0),
  to = Date.UTC(2023, 0);
const common = { from, to, origin: 11, settings: defaults };
test('period visits form one continuous interval and bracket a sign change in either direction', () => {
  for (const body of slowBodies) {
    const settings = { ...defaults, trueNode: true };
    const rows = periodTransits({ ...common, body, settings });
    expect(rows[0].from).toBe(from);
    expect(rows.at(-1)?.to).toBe(to);
    expect(rows.length).toBeGreaterThan(1);
    for (const [i, row] of rows.entries()) {
      const sign = (t: number) => signOf(longitudeAt(t, body, settings));
      expect(row.from).toBeLessThan(row.to);
      expect(row.sign).toBe(sign((row.from + row.to) / 2));
      expect(row.house).toBe(house(row.sign, common.origin));
      if (i > 0) {
        expect(row.from).toBe(rows[i - 1].to);
        expect(sign(row.from - 1000)).toBe(rows[i - 1].sign);
        expect(sign(row.from)).toBe(row.sign);
      }
    }
    if (body === 4) expect(rows.some((r, i) => i >= 2 && rows[i - 2].sign === r.sign)).toBe(true);
  }
});
test('changing the reference rotates the houses, leaving times and signs intact', () => {
  const a = periodTransits({ ...common, body: 7 });
  const b = periodTransits({ ...common, body: 7, origin: 0 });
  expect(b).toEqual(a.map((row) => ({ ...row, house: row.sign + 1 })));
  const opposite = periodTransits({ ...common, body: 8 });
  expect(opposite).toEqual(
    a.map((r) => ({ ...r, sign: (r.sign + 6) % 12, house: ((r.house + 5) % 12) + 1 })),
  );
});
test('no fabricated time outside the chart range and no empty interval at an endpoint', () => {
  const query = { ...common, body: 6 as const };
  expect(periodTransits({ ...query, to: from })).toEqual([]);
  expect(periodTransits({ ...query, from: endTransit, to: endTransit + day })).toEqual([]);
  expect(periodTransits({ ...query, from: firstTransit - day, to: firstTransit + 1 })[0]).toMatchObject({
    from: firstTransit,
    to: firstTransit + 1,
  });
  expect(periodTransits({ ...query, from: endTransit - day, to: endTransit + day }).at(-1)?.to).toBe(
    endTransit,
  );
  const first = periodTransits(query)[0];
  expect(periodTransits({ ...query, to: first.to })).toHaveLength(1);
});
