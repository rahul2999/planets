import { test, expect } from 'vitest';
import { entryForReturn, lifetimeReturns, returnTarget } from '../../../src/astrology/returns';
import { sky } from '../../../src/astrology/sky';
import { localClock } from '../../../src/locations/step';
import { signOf } from '../../../src/astrology/placements';

const site = { lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata', name: 'Test' };
test('the same Capricorn entry can precede a return or a reversal', () => {
  for (const [at, kind] of [
    [Date.UTC(2008, 6, 1), 'Nodal return'],
    [Date.UTC(1999, 5, 1), 'Nodal reversal'],
  ] as const) {
    const birth = sky(at, site);
    const hit = lifetimeReturns(birth).find(
      (r) => r.kind === kind && (kind === 'Nodal return' || r.cycle === 2),
    );
    if (!hit) throw Error('Missing crossing');
    expect(returnTarget(hit)).toBe(kind === 'Nodal return' ? 7 : 8);
    const entry = entryForReturn(birth, hit);
    if (entry === undefined) throw Error('Missing sign entry');
    expect(localClock(entry, site.zone).date).toBe('2026-12-05');
    expect(
      sky(entry - 1000, site)
        .longitudes.slice(7)
        .map(signOf),
    ).toEqual([10, 4]);
    expect(sky(entry, site).longitudes.slice(7).map(signOf)).toEqual([9, 3]);
    expect(localClock(hit.at, site.zone).date.startsWith('2027-')).toBe(true);
    if (kind === 'Nodal return') {
      expect(localClock(hit.at, site.zone).date).toBe('2027-02-05');
      const trueBirth = sky(at, site, { ...birth.settings, trueNode: true });
      const trueHit = lifetimeReturns(trueBirth).find((r) => r.kind === kind);
      const trueEntry = trueHit && entryForReturn(trueBirth, trueHit);
      expect(trueEntry && localClock(trueEntry, site.zone).date).toBe('2026-11-25');
    }
  }
});
test('each pass uses the most recent entry into its own target sign', () => {
  const birth = sky(Date.UTC(2000, 0, 1, 12), site);
  const returns = lifetimeReturns(birth);
  for (const hit of returns) {
    const entered = entryForReturn(birth, hit);
    if (entered === undefined) throw Error('Missing entry for ' + hit.kind);
    expect(entered).toBeLessThanOrEqual(hit.at);
    const sign = signOf(birth.longitudes[returnTarget(hit)]);
    expect(signOf(sky(entered, site).longitudes[hit.body])).toBe(sign);
    expect(signOf(sky(entered - 1000, site).longitudes[hit.body])).not.toBe(sign);
  }
  const saturn = returns.filter((h) => h.body === 6 && h.cycle === 1);
  expect(saturn.map((h) => h.pass)).toEqual([1, 2, 3]);
});
