import { test, expect } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { placements } from '../../../src/features/predictions/placements';
import { areaReading } from '../../../src/features/predictions/areaReading';
import { outlookPeriods } from '../../../src/features/predictions/outlook';

const data = {
  ...sky(Date.UTC(2000, 0, 1), { name: 'Test', zone: 'UTC', lon: 0, lat: 0 }),
  asc: 0,
  longitudes: [10, 1, 95, 65, 33, 300, 271, 275, 95],
};
const rows = placements(data);
test('work connects to its ruler, occupants and full aspects including the nodes only by placement', () => {
  const work = areaReading(data, rows, 10, data.at);
  expect(work.links).toContain('Saturn rules and occupies H10');
  expect(work.links).toContain('Rahu occupies H10');
  expect(work.links).toContain('Mars aspects H10');
  expect(work.links.join(' ')).not.toContain('Ketu');
  expect(work.current.evidence).toEqual([]);
  expect(work.upcoming).toHaveLength(3);
});
test('future contacts add a subperiod link or a new major link and stop at the clipped window', () => {
  const periods = outlookPeriods(data);
  for (let h = 1; h <= 12; h++) {
    const reading = areaReading(data, rows, h, data.at - 1);
    expect(reading.atBirth).toBe(true);
    expect(reading.upcoming.length).toBeGreaterThan(0);
    for (const r of reading.upcoming) {
      expect(r.from).toBeGreaterThanOrEqual(reading.current.to);
      expect(new Set(r.evidence).size).toBe(r.evidence.length);
      expect(r.evidence.length).toBeGreaterThan(0);
      const match = areaReading(data, rows, h, r.from);
      expect(match.current.evidence).toEqual(r.evidence);
      expect(match.current.pair.tone).toBe(r.pair.tone);
    }
    expect(areaReading(data, rows, h, periods[periods.length - 1].from).upcoming).toEqual([]);
  }
});
