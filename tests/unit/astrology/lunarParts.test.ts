import { expect, test } from 'vitest';
import { grahaParts, lunarPart } from '../../../src/astrology/lunarParts';
test('400 of 800 arcminutes enters the second half of all three scales', () => {
  for (const n of [60, 12, 36] as const) {
    const mid = 20;
    expect(lunarPart(mid, n)).toMatchObject({ part: n / 2 + 1, from: mid });
    expect(lunarPart(mid - 1e-7, n).part).toBe(n / 2);
    expect(lunarPart(360 - 1e-7, n).to).toBe(360);
    expect(lunarPart(360 / 27, n).part).toBe(1);
  }
});
test('graha Tithis wrap forward from the chosen anchor, Amsas start in each sign', () => {
  const a = grahaParts([354, 6, 30], 0, 'D9');
  expect(a[1]).toMatchObject({ number: 2, sign: 'Taurus', distance: 12, tithi: 'Shukla Dwitiya' });
  expect(a[2].number).toBe(1);
  expect(grahaParts([354, 6], 1, 'D9')[0].tithi).toBe('Krishna Amavasya');
});
