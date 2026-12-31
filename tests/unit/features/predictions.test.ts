import { test, expect } from 'vitest';
import {
  periodStrength,
  lordReadings,
  pairReading,
  outlookPeriods,
} from '../../../src/features/predictions/outlook';
import { runningPeriods } from '../../../src/astrology/timing';
import { day, sky } from '../../../src/astrology/sky';
import { highlights, placements } from '../../../src/features/predictions/placements';
import { periodExample, placementReading } from '../../../src/features/predictions/readings';

const chart = {
  ...sky(0, { lat: 0, lon: 0, zone: 'UTC', name: 'Test' }),
  asc: 31,
  longitudes: [150, 42, 28, 179, 79, 91, 221, 353, 173],
};
test('the Moon in H1 leads the standout placements and includes both sides', () => {
  const rows = placements(chart);
  const first = highlights(rows)[0];
  expect(first).toMatchObject({ name: 'Moon', home: 1, status: 'Exalted' });
  expect(first.reading).toContain('Feelings');
  expect(first.gift).not.toBe(first.risk);
  expect(rows[2].reasons).toContain('3° 00′ from the Ascendant');
  expect(rows[2].home).toBe(12);
  expect(placements({ ...chart, asc: 62 })[1].home).toBe(12);
});
test('three degree contacts wrap at Aries without treating adjacent signs as one house', () => {
  const rows = placements({ ...chart, longitudes: [359, 2, 2.01, 3, 92, 98, 221, 110, 290] });
  expect(rows[0].reasons.join(' ')).toContain('Moon (3° 00′)');
  expect(rows[0].reasons.join(' ')).not.toContain('Mars');
  expect(rows[1].reasons).toContain('3 bodies in Aries');
  expect(rows[0].reasons.join(' ')).not.toContain('bodies');
  expect(rows[7].status).toBe('');
  expect(rows[8].combustion).toBe(false);
});
test('all nine bodies have readings for all twelve houses and every chart includes its rising ruler', () => {
  for (let h = 1; h <= 12; h++) {
    const rows = placements({ ...chart, asc: h * 30 - 1 });
    expect(highlights(rows).some((row) => row.reasons.includes('Rules the rising sign'))).toBe(true);
    for (const p of rows) expect(placementReading(p.i, h)).toBeTruthy();
  }
});

test('the Dasha outlook explains supportive, challenging, mixed and inconclusive cases', () => {
  const s = { ...chart, asc: 0, longitudes: [10, 54, 161, 213, 94, 336, 40, 182, 2] };
  const rows = lordReadings(s, placements(s));
  expect(rows[0].tone).toBe('Supportive');
  expect(rows[2].tone).toBe('Challenging');
  expect(periodStrength(rows[2], { total: 440, minimum: 300 })).toContain('does not cancel');
  expect(periodStrength(rows[0], { total: 320, minimum: 390 })).toContain('opportunity remains');
  expect(periodStrength(rows[7])).toContain('sign ruler');
  expect(rows[6].tone).toBe('No clear lean');
  expect(rows[0].rules).toEqual([5]);
  expect(rows[7].rules).toEqual([]);
  expect(rows[7].support.join(' ')).toContain('Venus (sign ruler of Rahu)');
  const mixed = pairReading(rows[0], rows[2]);
  expect(mixed.tone).toBe('Mixed');
  expect(mixed.distance).toBe(6);
  expect(mixed.friction.join(' ')).toContain('competing priorities');
  expect(pairReading(rows[0], rows[0]).support).toEqual(rows[0].support);
  for (const major of rows)
    for (const sub of rows) {
      const r = pairReading(major, sub);
      expect(r.distance).toBeGreaterThanOrEqual(1);
      expect(r.distance).toBeLessThanOrEqual(12);
      expect(r.tone === 'Mixed').toBe(!!r.support.length && !!r.friction.length);
    }
});
test('debilitation with a possible cancellation retains both factors', () => {
  const s = { ...chart, asc: 0, longitudes: [193, 41, 95, 88, 125, 279, 40, 182, 2] };
  const sun = lordReadings(s, placements(s))[0];
  expect(sun.support.join(' ')).toContain('soften');
  expect(sun.friction.join(' ')).toContain('debilitated');
  expect(sun.tone).toBe('Mixed');
});
test.each([360, 365.25])(
  'periods span 120 years of %s days and agree with the existing Vimshottari clock',
  (year) => {
    const s = { ...chart, settings: { ...chart.settings, year } };
    const list = outlookPeriods(s);
    expect(list[0].from).toBe(s.at);
    expect(list.at(-1)?.to).toBe(s.at + 120 * day * year);
    list.forEach((period, i) => {
      if (i) expect(period.from).toBe(list[i - 1].to);
      for (const at of [period.from, period.to - 1]) {
        const rulers = runningPeriods(s, at);
        expect([rulers?.major.lord, rulers?.minor.lord]).toEqual([period.major, period.minor]);
      }
    });
  },
);

test('a mixed example includes both possibilities for the same house and neutral readings skip it', () => {
  for (let h = 1; h <= 12; h++) {
    const positive = periodExample(h, true, false)?.slice(0, -1);
    const challenge = periodExample(h, false, true)?.toLowerCase();
    const mixed = periodExample(h, true, true);
    expect(mixed).toBe(positive + ', but ' + challenge);
    expect(periodExample(h, false, false)).toBeUndefined();
  }
});
