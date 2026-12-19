import { test, expect } from 'vitest';
import { schedule, schemes, periods, instantFor } from '../../../src/astrology/dashas';
import { sky } from '../../../src/astrology/sky';
import { dasha } from '../../../src/astrology/timing';
const s = sky(Date.UTC(2000, 0, 1), { name: 'Test', zone: 'UTC', lat: 12, lon: 80 });
test('star periods and their subdivisions cover every system without gaps', () => {
  expect(Object.keys(schemes).map((n) => schedule(n, 0, false).total)).toEqual([
    120, 36, 108, 116, 112, 105, 100, 84, 72, 60, 36,
  ]);
  for (const [name, scheme] of Object.entries(schemes)) {
    const { rows, total } = schedule(name, 279, true);
    expect(rows[0].first).toBeLessThanOrEqual(0);
    expect(rows.at(-1)?.last).toBeGreaterThanOrEqual(total - 1e-8);
    for (const p of rows) expect(periods(scheme, p).at(-1)?.last).toBe(p.last);
  }
});
test('default start agrees with the natal timeline and angular clocks return', () => {
  const p = schedule('Vimshottari', s.longitudes[1], false).rows[0];
  expect(instantFor(s, p.first, 'Fixed days', 365.25)).toBeCloseTo(dasha(s.at, s.longitudes[1])[0].start, 0);
  for (const basis of ['Solar angle', '360 Tithis'] as const) {
    const at = instantFor(s, 1, basis, 365);
    const a = sky(at, s.site);
    const phase = (v: typeof s) =>
      basis === 'Solar angle' ? v.longitudes[0] : v.longitudes[1] - v.longitudes[0];
    expect(phase(a)).toBeCloseTo(phase(s), 3);
  }
});
