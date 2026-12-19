import { expect, test } from 'vitest';
import { drig, rasiDasha, systems } from '../../../src/astrology/rasiDasha';
import { strengths } from '../../../src/astrology/rasiStrength';
import { sky } from '../../../src/astrology/sky';
import { vargas } from '../../../src/astrology/divisions';
const s = sky(0, { lat: 0, lon: 0, zone: 'UTC', name: 'Test' });
test('Drig works through three aspect groups from the ninth', () => {
  expect(new Set(drig(2)).size).toBe(10);
  expect(new Set(drig(2, true)).size).toBe(12);
  expect(drig(6)).toEqual([2, 5, 8, 11, 3, 1, 10, 7, 4, 0, 9, 6]);
});
test('Narayana supports co-ruler and axis overrides, Saturn and Ketu exceptions and second cycles', () => {
  const data = { ...s, asc: 0, longitudes: [0, 30, 210, 150, 90, 20, 300, 240, 240] };
  const a = strengths(data);
  expect(a.rulers[7]).toBe(8);
  expect(a.rulers[10]).toBe(7);
  const b = rasiDasha(data, 'D1', 'Narayana', { opposites: [6], scorpio: 2, aquarius: 6 });
  expect(b.start).toBe(6);
  expect(b.power.rulers[10]).toBe(6);
  expect(b.rows.at(-1)?.last).toBe(144);
  expect(rasiDasha(data, 'D1', 'Narayana', { start: 4 }).order).toEqual([
    4, 9, 2, 7, 0, 5, 10, 3, 8, 1, 6, 11,
  ]);
  expect(rasiDasha(data, 'D1', 'Narayana', { start: 10 }).order.slice(0, 3)).toEqual([10, 11, 0]);
  expect(rasiDasha(data, 'D1', 'Narayana', { start: 8 }).order.slice(0, 3)).toEqual([8, 0, 4]);
});
test('sign periods are contiguous and subperiods preserve both endpoints across all divisions', () => {
  for (const id of vargas)
    for (const system of systems) {
      const x = rasiDasha(s, id, system, { reverseDual: true });
      expect(new Set(x.order).size, system).toBe(12);
      const row = x.rows[0],
        sub = x.children(row);
      expect(sub[0].first).toBe(row.first);
      expect(sub[11].last).toBe(row.last);
      expect(x.rows.every((r, j, a) => r.first < r.last && (!j || a[j - 1].last === r.first))).toBe(true);
    }
});
