import { test, expect } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { shadbala, aspect, solarClock } from '../../../src/astrology/strength';
import { houses } from '../../../src/astrology/houses';
const site = { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' };
const s = sky(Date.parse('2000-01-01T12:00Z'), site);
test('aspect knots, special aspects and wraparound', () => {
  expect([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300].map((d) => aspect(0, 350, 350 + d))).toEqual([
    0, 0, 15, 45, 30, 0, 60, 45, 30, 15, 0,
  ]);
  for (const [i, d] of [
    [2, 90],
    [4, 240],
    [6, 270],
  ])
    expect(aspect(i, 0, d)).toBe(60);
});
test('the seven planets reconcile in virupas and share one solar day', () => {
  const rows = shadbala(s);
  expect(rows?.map((r) => r.minimum)).toEqual([390, 360, 300, 420, 390, 330, 300]);
  expect(solarClock(s)?.weekday).toBe(6);
  expect(rows?.filter((r) => r.time.Hora)).toHaveLength(1);
  expect(rows?.[4].time.Tribhaga).toBe(60);
  expect(rows?.[3].time.Nathonnata).toBe(60);
  expect(rows?.[0].cheshta).toBe(rows?.[0].time.Ayana);
  expect(rows?.[1].cheshta).toBe(rows?.[1].time.Paksha);
  for (const r of rows ?? []) {
    expect(r.total).toBeCloseTo(r.sthana + r.dig + r.kala + r.cheshta + r.natural + r.drik, 8);
    expect(r.kala).toBeCloseTo(
      Object.values(r.time).reduce((a, b) => a + b),
      8,
    );
    expect(r.vargas).toHaveLength(7);
    expect(r.dig).toBeLessThanOrEqual(60);
  }
});
test('war transfers balance and polar days do not produce invented totals', () => {
  const war = shadbala({
    ...s,
    longitudes: [0, 40, 359.9, 0.2, 90, 120, 160, 200, 20],
    latitudes: [0, 0, 1, -1, 0, 0, 0],
  });
  expect(war?.[2].time.Yuddha).toBeGreaterThan(0);
  expect(war?.[3].time.Yuddha).toBe(-(war?.[2].time.Yuddha ?? 0));
  expect(shadbala({ ...s, site: { ...site, lat: 86 } })).toBeUndefined();
});
test('all three house systems assign every planet once', () => {
  for (const system of ['Whole sign', 'Equal', 'Sripati'] as const) {
    const h = houses(s, system);
    expect(h.flatMap((x) => x.occupants).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    if (system !== 'Whole sign') expect(h[0].center).toBeCloseTo(s.asc);
  }
});
