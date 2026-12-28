import { expect, test } from 'vitest';
import { badhaka, interval } from '../../../src/astrology/bhaga';
import { fortune, sahams } from '../../../src/astrology/sahams';
import { sky } from '../../../src/astrology/sky';
const data = sky(Date.UTC(2000, 0, 1), { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
test('Badhaka uses classical lords and counts whole houses from each Lagna', () => {
  const expected = [10, 9, 8, 1, 0, 11, 4, 3, 2, 7, 6, 5];
  const rulers = [6, 6, 4, 5, 2, 4, 0, 1, 3, 2, 5, 3];
  for (const [i, sign] of expected.entries()) {
    const b = badhaka({ ...data, asc: i * 30, longitudes: Array(9).fill(0) });
    expect(b).toMatchObject({ sign, lord: rulers[i], occupied: i === 0 ? 1 : 13 - i });
  }
});
test('distance to the numbered degree stays fixed when moving the range', () => {
  expect(interval(349.75, 20, 'End')).toMatchObject({ distance: 0.25, inside: true });
  expect(interval(349.75, 20, 'Start')).toMatchObject({ distance: 0.25, inside: false });
  expect(interval(350.25, 20, 'Middle').distance).toBe(0.25);
  expect(interval(350, 20, 'End')).toMatchObject({ distance: 0, inside: false });
});
test('Fortuna reverses at night. Only Punya applies the extra sign outside the arc', () => {
  const s = { ...data, asc: 60, longitudes: [350, 20, ...data.longitudes.slice(2)] };
  expect(fortune(s, true)).toEqual({ fortuna: 90, punya: 120, correction: 30 });
  expect(fortune(s, false)).toEqual({ fortuna: 30, punya: 30, correction: 0 });
  for (const asc of [350, 0, 20, 60, 340]) {
    const chart = { ...s, asc };
    for (const day of [true, false]) expect(fortune(chart, day).punya).toBe(sahams(chart, day)[0].angle);
  }
  expect(fortune({ ...s, asc: 350 }, true)).toEqual({ fortuna: 20, punya: 20, correction: 0 });
});
