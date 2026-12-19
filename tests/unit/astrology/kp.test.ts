import { test, expect } from 'vitest';
import { chain, kpCuts, nadi, prasna } from '../../../src/astrology/kp';
test('KP subs start with the parent lord and divide at sign boundaries', () => {
  expect(kpCuts).toHaveLength(250);
  expect(chain(0).names).toEqual(Array(6).fill('Ketu'));
  expect(chain(7 / 9).names[1]).toBe('Venus');
  expect(chain(359.9999).names.slice(0, 2)).toEqual(['Mercury', 'Saturn']);
  for (let i = 0; i < 12; i++) expect(kpCuts).toContain(i * 30);
  for (let i = 1; i <= 249; i++) {
    const r = prasna(i, 249);
    if (!r) throw Error(String(i));
    const { asc, start, end } = r;
    const v = chain(asc).levels;
    expect(v[1].start).toBeLessThanOrEqual(start + 1e-10);
    expect(v[1].end).toBeGreaterThanOrEqual(end - 1e-10);
    expect(v.every((r) => asc >= r.start - 1e-10 && asc < r.end + 1e-10)).toBe(true);
  }
});
test('1800 numbers cover each sign with 150 distinct intervals', () => {
  expect(prasna(0, 108)).toBeUndefined();
  expect(prasna(249.1, 249)).toBeUndefined();
  for (const uniform of [true, false])
    for (let i = 1; i <= 1800; i++) {
      const r = prasna(i, 1800, uniform);
      if (!r) throw Error(String(i));
      if (nadi(r.asc, uniform).slot !== ((i - 1) % 150) + 1) throw Error(String(i));
    }
  expect(prasna(1800, 1800)?.end).toBe(360);
});
