import { expect, test } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { jaimini, grahaArudhas } from '../../../src/astrology/graha';
import { projection } from '../../../src/astrology/indicators';
const s = sky(Date.UTC(2000, 0, 1), { name: 'Test', lat: 0, lon: 0, zone: 'UTC' });
test('planet projections choose stronger signs and retain the dual projections', () => {
  const x = grahaArudhas({ ...s, longitudes: [11, 2, 0, 11, 0, 11, 0, 3, 9].map((v) => 30 * v + 1) });
  expect(x.map((r) => r[0].index)).toEqual([9, 4, 9, 2, 10, 1, 3, 5, 5]);
  expect(x.map((r) => r.length)).toEqual([1, 1, 2, 2, 2, 2, 2, 1, 1]);
  expect(x[2][1]).toEqual({ via: 7, index: 2, adjusted: false });
});
test('an axial projection advances nine signs in either direction of the zodiac', () => {
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 12; j++) {
      const result = projection(i, j);
      expect(result.adjusted).toBe((i - j) % 3 === 0);
      expect((result.index - i) % 6).not.toBe(0);
    }
});

test('nodes change the Atmakaraka selection and trigger the Venus convention', () => {
  const chart = { ...s, asc: 0, longitudes: [25, 42, 64, 96, 121, 155, 182, 211, 31] };
  const a = jaimini(chart);
  expect(a.ak).toBe(0);
  expect(a.node).toBe(true);
  expect(a.maheswara).toBe(5);
  expect(a.pair).toContain(a.rudra);
  expect(jaimini(chart, true).ak).toBe(7);
});
test('Brahma substitution and ordinary eighth lord follow the birth positions', () => {
  const chart = { ...s, asc: 0, longitudes: [29, 5, 65, 1, 41, 71, 250, 95, 275] };
  const j = jaimini(chart);
  expect(j.base).toBe(0);
  expect(j.alternate).toBe(true);
  expect(j.node).toBe(false);
  expect(j.maheswara).toBe(j.candidate);
  for (let k = 0; k < 12; k++) {
    const p = jaimini({ ...s, asc: 30 * k });
    expect(p.brahma).toBeLessThan(6);
    if (p.candidate >= 6) expect(p.brahma).toBe(p.candidate - 4);
  }
});
