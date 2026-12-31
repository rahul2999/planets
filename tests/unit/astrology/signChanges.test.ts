import { test, expect } from 'vitest';
import {
  entryForReturn,
  signChanges,
  lifetimeReturns,
  majorWindows,
  periodAt,
  lifeEnd,
} from '../../../src/astrology/returns';
import { sky, defaults } from '../../../src/astrology/sky';
import { localClock } from '../../../src/locations/step';
import { dasha, junctions } from '../../../src/astrology/timing';
import { searchTransits } from '../../../src/astrology/transits';
import { signOf } from '../../../src/astrology/placements';

const site = { lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata', name: 'Test' };
test('a July personal nodal return and the December sign change can both be correct', () => {
  const birth = sky(Date.UTC(2007, 10, 30), site);
  const hit = lifetimeReturns(birth).find((r) => r.kind === 'Nodal return');
  if (!hit) throw Error('Missing return');
  expect(localClock(hit.at, site.zone).date).toBe('2026-07-06');
  expect(signOf(sky(hit.at, site).longitudes[7])).toBe(10);
  const changes = signChanges(2026, site.zone, defaults);
  expect(changes.map((c) => [localClock(c.at, site.zone).date, c.body, c.from, c.to])).toEqual([
    ['2026-06-02', 4, 2, 3],
    ['2026-10-31', 4, 3, 4],
    ['2026-12-05', 7, 10, 9],
  ]);
  const at = changes[2].at;
  expect(Math.abs(at - Date.parse('2026-12-05T17:02Z'))).toBeLessThan(60000);
  expect(
    sky(at - 1000, site)
      .longitudes.slice(7)
      .map(signOf),
  ).toEqual([10, 4]);
  expect(sky(at, site).longitudes.slice(7).map(signOf)).toEqual([9, 3]);
  const finder = searchTransits({
    start: Date.UTC(2026, 11, 1, 0, 0, 0, 567),
    settings: defaults,
    natal: [],
  });
  expect(
    finder.filter((e) => e.type === 'Sign' && ['Rahu', 'Ketu'].includes(e.body)).map((e) => e.at),
  ).toEqual([at, at]);
});
test('the selected zodiac, node method and local date apply to the same sky as the transit chart', () => {
  for (const [zodiac, date] of [
    ['Lahiri', '2026-11-25'],
    ['Tropical', '2026-07-27'],
  ] as const) {
    const node = signChanges(2026, site.zone, { zodiac, trueNode: true }).find((c) => c.body === 7);
    expect(node && localClock(node.at, site.zone).date).toBe(date);
  }
  const [first] = signChanges(2026, 'America/Los_Angeles', defaults);
  expect(localClock(first.at, 'America/Los_Angeles').date).toBe('2026-06-01');
  expect(localClock(first.at, site.zone).date).toBe('2026-06-02');
});
test('Jupiter and Saturn include retrograde re-entry and the Pisces to Aries wrap', () => {
  const rows = signChanges(2027, site.zone, defaults);
  expect(
    rows.filter((c) => c.body === 6).map((c) => [localClock(c.at, site.zone).date, c.from, c.to]),
  ).toEqual([
    ['2027-06-03', 11, 0],
    ['2027-10-20', 0, 11],
  ]);
  expect(rows[0]).toMatchObject({ body: 4, from: 4, to: 3 });
  expect(localClock(rows[0].at, site.zone).date).toBe('2027-01-25');
  for (const c of rows) {
    expect(signOf(sky(c.at - 1000, site).longitudes[c.body])).toBe(c.from);
    expect(signOf(sky(c.at, site).longitudes[c.body])).toBe(c.to);
  }
});
test('every visible major period opens on the correct side of its junction', () => {
  for (const year of [360, 365.25] as const) {
    const birth = sky(Date.UTC(2000, 0, 1, 12), site, { ...defaults, year });
    const list = dasha(birth.at, birth.longitudes[1], year);
    const windows = majorWindows(birth, list);
    expect(windows[0].at).toBe(birth.at);
    expect(windows[0].major.start).toBeLessThan(birth.at);
    expect(windows.at(-1)?.until).toBe(lifeEnd(birth));
    expect(windows.slice(1).map((w) => w.at)).toEqual(
      junctions(list, birth.at)
        .filter((j) => j.major && j.at < lifeEnd(birth))
        .map((j) => j.at),
    );
    for (const [i, w] of windows.entries()) {
      expect(periodAt(list, w.at)?.major).toBe(w.major);
      expect(periodAt(list, w.until - 1000)?.major).toBe(w.major);
      if (i) expect(w.at).toBe(windows[i - 1].until);
    }
  }
});

test('a Capricorn Rahu must first enter Capricorn before the return', () => {
  const birth = sky(Date.UTC(2008, 6, 1), site);
  const returns = lifetimeReturns(birth);
  expect(birth.longitudes.slice(7).map(signOf)).toEqual([9, 3]);
  const hit = returns.find((r) => r.kind === 'Nodal return');
  if (!hit) throw Error('Missing return');
  expect(localClock(hit.at, site.zone).date).toBe('2027-02-05');
  const entry = entryForReturn(birth, hit);
  expect(entry && localClock(entry.at, site.zone).date).toBe('2026-12-05');
  for (const h of returns) {
    const change = entryForReturn(birth, h);
    if (!change) throw Error('Missing entry for ' + h.kind);
    expect(change.at).toBeLessThanOrEqual(h.at);
    expect(change.to).toBe(signOf(birth.longitudes[h.kind === 'Nodal reversal' ? 8 : h.body]));
    expect(signOf(sky(change.at, site).longitudes[h.body])).toBe(change.to);
    expect(signOf(sky(change.at - 1000, site).longitudes[h.body])).toBe(change.from);
  }
});
