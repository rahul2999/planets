import { test, expect } from 'vitest';
import { birthStar, matching } from '../../../src/astrology/matching';

test('direction matters and exceptions never rewrite the raw score', () => {
  const same = matching(0, 4);
  expect(same.rows.map((r) => r[1])).toEqual([1, 2, 3, 4, 5, 6, 7, 0]);
  expect(same.total).toBe(28);
  expect(same.exceptions).toHaveLength(1);
  expect(matching(0, 14).rows[5][1]).toBe(5);
  expect(matching(14, 0).rows[5][1]).toBe(6);
  expect(matching(0, (17 * 360) / 27 + 1).tamil.at(-1)?.[1]).toBe(false);
  expect(matching(0, (12 * 360) / 27 + 1).rows[3][1]).toBe(0);
  expect(matching(0, 31).rows[6][1]).toBe(0);
  expect(birthStar(359.99).syllable).toBe('Chi');
});
test('every star quarter pairs with every other within the eight limits', () => {
  let max = 0;
  for (let i = 0; i < 108; i++)
    for (let j = 0; j < 108; j++) {
      const r = matching(((i + 0.5) * 360) / 108, ((j + 0.5) * 360) / 108);
      if (!r.rows.every(([, v], k) => v >= 0 && v <= k + 1) || !r.a.syllable || r.tamil.length !== 10)
        throw Error(i + ' / ' + j);
      max = Math.max(max, r.total);
    }
  expect(max).toBe(36);
});
