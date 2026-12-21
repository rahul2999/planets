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

test('Brahma, Sthira, Navamsa and Rudramsa cover their fixed cycles', () => {
  const annual = (n: (typeof systems)[number]) => rasiDasha(s, 'D1', n).rows.at(-1)?.last;
  expect(annual('Brahma')).toBe(72);
  expect(annual('Navamsa')).toBe(108);
  expect(annual('Sthira')).toBe(96);
  expect(annual('Rudramsa Mandooka')).toBe(96);
  const frog = rasiDasha(s, 'D1', 'Rudramsa Mandooka', { start: 0 });
  expect(frog.order).toEqual([0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11]);
  expect(frog.power.p).toEqual(rasiDasha(s, 'D11', 'Narayana').power.p);
});
test('even signs start Navamsa from their respective facing signs', () => {
  expect([1, 3, 5, 7, 9, 11].map((i) => rasiDasha({ ...s, asc: i * 30 }, 'D1', 'Navamsa').start)).toEqual([
    6, 10, 11, 0, 4, 5,
  ]);
});
test('division seeds preserve Narayana complements and use the intended charts', () => {
  const a = rasiDasha({ ...s, asc: 10.5 }, 'D9', 'Lagnaamsaka');
  const b = rasiDasha(s, 'D9', 'Padanaathaamsa');
  expect(a.start).toBe(3);
  expect(a.power.p).toEqual(strengths(s).p);
  expect(b.power.p).toEqual(rasiDasha(s, 'D9', 'Narayana').power.p);
  for (const x of [a, b]) expect(x.rows.at(-1)?.last).toBe(144);
});
test('Varnada follows natal parity, with inclusive counts between 1 and 12', () => {
  for (let i = 0; i < 12; i++) {
    const r = rasiDasha({ ...s, asc: i * 30 }, 'D1', 'Varnada');
    expect(r.direction).toBe(i % 2 ? -1 : 1);
    expect(r.rows.every((x) => x.last - x.first >= 1 && x.last - x.first <= 12)).toBe(true);
  }
});

test('Paryaaya starts successive groups from trines, opposites or quadrants', () => {
  for (const [name, first] of [
    ['Chara Paryaaya', [0, 4, 8, 1]],
    ['Sthira Paryaaya', [0, 6, 1, 7]],
    ['Ubhaya Paryaaya', [0, 3, 6, 9]],
  ] as const) {
    const x = rasiDasha(s, 'D6', name, { start: 0 });
    expect(x.order.slice(0, 4)).toEqual(first);
    expect(x.rows.at(-1)?.last).toBe(144);
    expect(rasiDasha(s, 'D6', name, { start: 3 }).direction).toBe(-1);
  }
});

test('Narayana example 66 follows the Leo seed, including the first three durations', () => {
  const testSky = { ...s, asc: 125, longitudes: [95, 255, 125, 130, 40, 215, 35, 200, 20] };
  const r = rasiDasha(testSky, 'D1', 'Narayana', { start: 4 });
  expect(r.order).toEqual([4, 9, 2, 7, 0, 5, 10, 3, 8, 1, 6, 11]);
  expect(r.rows.slice(0, 3).map((v) => v.last - v.first)).toEqual([1, 8, 2]);
});
test('fixed and dual seeds use the regular, Saturn or Ketu progression', () => {
  const order = (start: number, exception: 'Regular' | 'Saturn' | 'Ketu') =>
    rasiDasha(s, 'D1', 'Narayana', { start, exception }).order;
  expect(order(1, 'Regular')).toEqual([1, 8, 3, 10, 5, 0, 7, 2, 9, 4, 11, 6]);
  expect(order(2, 'Regular')).toEqual([2, 10, 6, 5, 1, 9, 8, 4, 0, 11, 7, 3]);
  expect(order(2, 'Ketu')).toEqual([2, 6, 10, 11, 3, 7, 8, 0, 4, 5, 9, 1]);
  for (let i = 0; i < 12; i++) {
    expect(order(i, 'Saturn')).toEqual(Array.from({ length: 12 }, (_, k) => (i + k) % 12));
    expect(order(i, 'Ketu')).toEqual(order(i, 'Regular').map((x) => (24 + 2 * i - x) % 12));
  }
});
test('manual strength applies beyond opposites, with explicit pairs taking precedence', () => {
  const testSky = { ...s, asc: 0 };
  const opt = { signOrder: [8, 0, 4], planetOrder: [8, 7, 2, 6] };
  const m = strengths(testSky, opt);
  expect(m.rulers[7]).toBe(8);
  expect(m.rulers[10]).toBe(7);
  expect(rasiDasha(testSky, 'D1', 'Trikona', opt).start).toBe(8);
  const b = strengths(testSky, { ...opt, scorpio: 2, opposites: [6] });
  expect(b.axis(0)).toBe(6);
  expect(b.rulers[7]).toBe(2);
});

test('Sudasa quadrants reverse for Taurus with Ketu and Chara distinguishes exaltation', () => {
  const r = (start: number, exception: 'Regular' | 'Ketu') =>
    rasiDasha(s, 'D1', 'Sudasa', { start, exception }).order.slice(0, 7);
  expect(r(0, 'Regular')).toEqual([0, 3, 6, 9, 1, 4, 7]);
  expect(r(1, 'Regular')).toEqual([1, 10, 7, 4, 0, 9, 6]);
  expect(r(1, 'Ketu')).toEqual([1, 4, 7, 10, 2, 5, 8]);
  const chart = { ...s, asc: 0, longitudes: s.longitudes.map((x, i) => (i === 2 ? 275 : x)) };
  const a = rasiDasha(chart, 'D1', 'Chara · Parasara');
  const b = rasiDasha(chart, 'D1', 'Chara · K.N. Rao');
  expect(a.rows[0].last).toBe(10);
  expect(b.rows[0].last).toBe(9);
  expect(a.order).toEqual(b.order);
});
