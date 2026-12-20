import { expect, test } from 'vitest';
import { bindus, combinations, conditions } from '../../../src/astrology/analysis';
import { sky } from '../../../src/astrology/sky';

const chart = sky(0, { lat: 0, lon: 0, zone: 'UTC', name: 'Test' });
test('Ashtakavarga totals stay constant as the ascendant rotates', () => {
  for (let asc = 0; asc < 360; asc += 30) {
    const matrix = bindus({ ...chart, asc });
    expect(matrix[0].points.map((_, i) => matrix.reduce((n, row) => n + row.points[i].length, 0))).toEqual([
      48, 49, 39, 54, 56, 52, 39,
    ]);
    expect(matrix.reduce((n, row) => n + row.total, 0)).toBe(337);
  }
});
test('house aspects wrap across Aries and sign matches are explicit', () => {
  const sample = { ...chart, asc: 0, longitudes: [10, 215, 355, 12, 3, 24, 19, 90, 270] };
  const info = conditions(sample);
  expect(info[0].uccha).toBe(60);
  expect(info[2].aspects).toEqual([6, 3, 7]);
  expect(combinations(sample).find((item) => item[0] === 'Budha Aditya')?.[1]).toBe(true);
});

test('the benefic houses include the correct individual contributors', () => {
  const rows = bindus({ ...chart, asc: 0, longitudes: Array(9).fill(0) });
  expect(rows[0].points[4]).toEqual(['Sun', 'Mars', 'Mercury', 'Jupiter', 'Lagna']);
  expect(rows[3].points[4]).toEqual(rows[0].points[4]);
  expect(rows[11].points[1]).toEqual(['Jupiter']);
  expect(rows[4].points[3]).toEqual(['Sun', 'Mercury', 'Venus']);
  expect(rows[4].points[5]).toContain('Mars');
});

test('a common ninth and tenth lord alone cannot form a conjunction', () => {
  const hit = (asc: number, name: string) =>
    combinations({ ...chart, asc, longitudes: [0, 30, 60, 180, 210, 240, 270, 90, 270] }).find(
      ([n]) => n === name,
    )?.[1];
  expect(hit(30, 'Dharma Karmadhipati')).toBe(false);
  expect(hit(0, 'Adhi')).toBe(true);
  expect(hit(0, 'Pitru')).toBe(false);
});

test('Dosha explanations agree with their combined test, including the node axis', async () => {
  const { groupOf, evidence } = await import('../../../src/astrology/rules');
  const axis = { ...chart, longitudes: [180, 220, 230, 240, 250, 260, 270, 0, 180] };
  expect(combinations(axis).find(([n]) => n === 'Kala Sarpa')?.[1]).toBe(false);
  for (const s of [chart, axis, { ...chart, asc: 235 }])
    for (const [name, hit] of combinations(s)) {
      if (groupOf(name) !== 'Dosha checks') continue;
      const checks = evidence(s, name)?.checks.map(([, v]) => v);
      expect(name === 'Kemadruma' ? checks?.every(Boolean) : checks?.some(Boolean)).toBe(hit);
    }
});

test('Yoga results include only the planets involved in the matched D1 rule', () => {
  const sample = sky(Date.parse('2000-01-01T12:00Z'), {
    lat: 28.6139,
    lon: 77.209,
    zone: 'Asia/Kolkata',
    name: 'Test',
  });
  const matches = combinations(sample);
  const bodies = (name: string) => matches.find(([n]) => n === name)?.[3];
  expect(bodies('Gaja Kesari')).toEqual([1, 4]);
  expect(bodies('Dharma Karmadhipati')).toEqual([6, 4]);
  expect(bodies('Viparita Raja')).toEqual([5]);
  expect(bodies('Parivartana')).toEqual([2, 6]);
  expect(bodies('Sunapha')).toEqual([1, 5]);
  expect(bodies('Chandra Mangala')).toEqual([]);
});

test('multiple links include each planet once and exclude the nodes', () => {
  const sample = { ...chart, asc: 0, longitudes: [0, 0, 0, 0, 0, 0, 0, 30, 210] };
  const rows = combinations(sample);
  expect(rows.find(([n]) => n === 'Sunapha')?.[3]).toEqual([]);
  expect(rows.find(([n]) => n === 'Dhana')?.[3]).toEqual([5, 0, 4, 6]);
  // Saturn falls in Aries. Mars rules Aries and Venus rules Libra, Saturn’s exaltation sign.
  expect(rows.find(([n]) => n === 'Neecha Bhanga')?.[3]).toEqual([6, 2, 5]);
});
