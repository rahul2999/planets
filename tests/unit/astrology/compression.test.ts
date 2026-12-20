import { expect, test } from 'vitest';
import { compress, compressionSystems, type ScaledPeriod } from '../../../src/astrology/compression';
import { day, sky } from '../../../src/astrology/sky';
import { levels } from '../../../src/astrology/dashas';
import { dasha } from '../../../src/astrology/timing';

const start = Date.UTC(2000, 0, 1, 12);
const event = sky(start, { name: 'Example', zone: 'UTC', lat: 12, lon: 78 });
const seed = event.longitudes[1];
function covers(rows: ScaledPeriod[], from: number, to: number) {
  expect(rows[0].from).toBeCloseTo(from, 2);
  expect(rows.at(-1)?.to).toBeCloseTo(to, 2);
  for (const [i, p] of rows.entries()) {
    expect(p.origin).toBeGreaterThanOrEqual(0);
    expect(p.origin).toBeLessThan(12);
    expect(p.name.length).toBeGreaterThan(0);
    expect(p.to).toBeGreaterThan(p.from);
    if (i) expect(p.from).toBeCloseTo(rows[i - 1].to, 2);
  }
}
test('each system covers an event interval and subdivides every level through Deha', () => {
  for (const system of compressionSystems) {
    const { major, running, inside } = compress(event, system, seed, start, day * 365);
    covers(major, start, start + day * 365);
    expect(running(start - 1)).toEqual([]);
    expect(running(start + day * 365)).toEqual([]);
    for (const at of [start, major[1].from, start + day * 101, start + day * 365 - 1]) {
      const path = running(at);
      expect(path, system).toHaveLength(levels.length);
      for (const [depth, p] of path.slice(0, -1).entries()) {
        covers(inside(p, depth), p.from, p.to);
        expect(p.from).toBeLessThanOrEqual(at);
        expect(p.to).toBeGreaterThan(at);
      }
    }
  }
});
test('the Vimshottari balance agrees with the established clock, even at a two minute scale', () => {
  for (const duration of [120000, day, 365.25 * day]) {
    const { major } = compress(event, 'Vimshottari', seed, start, duration);
    const before = dasha(start, seed, duration / day / 120);
    expect(major).toHaveLength(before.length);
    for (const [i, p] of major.entries()) {
      expect(p.lord).toBe(before[i].lord);
      expect(p.from).toBeCloseTo(Math.max(start, before[i].start), 2);
      expect(p.to).toBeCloseTo(Math.min(start + duration, before[i].end), 2);
    }
  }
});
test('hybrid switches from planetary lords to signs and rejects invalid lengths', () => {
  const path = compress(event, 'Rasi-Bhukta Vimshottari', 0, start, day).running(start);
  expect(path[0].name).toBe('Ketu');
  expect(path[1].name).not.toBe('Ketu');
  expect(path[0].origin).toBe(Math.floor(event.longitudes[8] / 30));
  expect(path[1].origin).toBe(path[1].lord);
  expect(() => compress(event, 'Vimshottari', seed, start, 0)).toThrow(RangeError);
});
