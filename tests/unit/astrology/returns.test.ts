import { test, expect } from 'vitest';
import { lifetimeReturns, lifeEnd, periodAt, ageAt, crossings } from '../../../src/astrology/returns';
import { sky, day, difference, norm, longitudeAt } from '../../../src/astrology/sky';
import { dasha } from '../../../src/astrology/timing';
const birth = sky(Date.UTC(2000, 0, 1, 12), { lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata', name: 'Test' });
test('return times solve for longitude and retain three passes in one Saturn cycle', () => {
  const rows = lifetimeReturns(birth);
  const saturn = rows.filter((x) => x.kind === 'Saturn' && x.cycle === 1);
  expect(saturn.map((x) => x.retrograde)).toEqual([false, true, false]);
  expect(saturn.map((x) => x.pass)).toEqual([1, 2, 3]);
  for (const [index, hit] of rows.entries()) {
    expect(hit.at).toBeGreaterThan(index ? rows[index - 1].at : birth.at);
    expect(hit.at).toBeLessThan(lifeEnd(birth));
    const target = birth.longitudes[hit.kind === 'Nodal reversal' ? 8 : hit.body];
    expect(Math.abs(difference(longitudeAt(hit.at, hit.body, birth.settings), target))).toBeLessThan(0.0001);
  }
  // Independent JPL Horizons apparent ecliptic longitudes at rounded UTC times.
  const jupiter = rows.find((h) => h.kind === 'Jupiter');
  if (!jupiter) throw Error('Missing Jupiter');
  const expected = [25.4207952, 40.8058447, 40.8077127, 40.8147158];
  [jupiter, ...saturn].forEach((hit, i) => {
    const at = Date.parse(
      ['2011-05-14T11:32Z', '2028-07-29T20:14Z', '2028-09-16T02:43Z', '2029-04-05T09:20Z'][i],
    );
    expect(Math.abs(at - hit.at)).toBeLessThan(60000);
    const natal = i ? 40.3956492 : 25.2530736;
    const error = difference(expected[i] - sky(at, birth.site).offset, natal - birth.offset);
    expect(Math.abs(error) * 3600).toBeLessThan(90);
  });
});
test('mean and true nodes return together and reverse separately', () => {
  const dates = [];
  for (const trueNode of [false, true]) {
    const b = sky(birth.at, birth.site, { ...birth.settings, trueNode });
    const nodes = lifetimeReturns(b).filter((e) => e.body === 7);
    expect(nodes[0].kind).toBe('Nodal reversal');
    expect(nodes[1].kind).toBe('Nodal return');
    dates.push(nodes[1].at);
    for (const row of nodes) {
      const skyAt = sky(row.at, b.site, b.settings);
      for (const j of [7, 8])
        expect(
          Math.abs(difference(skyAt.longitudes[j], b.longitudes[row.kind === 'Nodal return' ? j : 15 - j])),
        ).toBeLessThan(0.0001);
    }
  }
  expect(Math.abs(dates[1] - dates[0])).toBeGreaterThan(day);
});
test('birth and wraparound are not returns and dates use civil age', () => {
  const hit = crossings(0, 3700 * day, 4, (t) => norm(359.9 + (t / day) * 0.1));
  expect(hit).toHaveLength(1);
  expect(Math.abs(hit[0].at - 3600 * day)).toBeLessThan(300);
  expect(ageAt(Date.UTC(2000, 0, 1), Date.UTC(2010, 0, 1, 22), 'Europe/London')).toBe(10);
  expect(ageAt(Date.UTC(2000, 1, 29), Date.UTC(2010, 1, 28), 'UTC')).toBe(9);
  expect(lifetimeReturns(sky(Date.UTC(2100, 0, 1), birth.site))).toEqual([]);
  const list = dasha(birth.at, birth.longitudes[1], 360);
  expect(periodAt(list, list[1].start)?.major).toBe(list[1]);
  expect(periodAt(list, list[1].start)?.minor.lord).toBe(list[1].lord);
});
