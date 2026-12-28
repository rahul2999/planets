import { expect, test } from 'vitest';
import { lunarGrid } from '../../../src/astrology/lunarGrid';
import { defaults } from '../../../src/astrology/sky';
test('April 2024 primary phases match USNO UTC times and cross local midnight', () => {
  const utc = lunarGrid('2024-04', 'UTC', defaults);
  const east = lunarGrid('2024-04', 'Asia/Tokyo', defaults);
  for (const [i, name, h, m] of [
    [8, 'New Moon', 18, 21],
    [15, 'First quarter', 19, 13],
    [23, 'Full Moon', 23, 49],
  ] as const) {
    const mark = utc[i - 1].marks.find((x) => x.name === name);
    expect(Math.abs((mark?.at ?? 0) - Date.UTC(2024, 3, i, h, m))).toBeLessThan(120000);
    expect(east[i].marks).toContainEqual(mark);
  }
  expect(utc[7].light).toBeLessThan(2);
  expect(utc[22].light).toBeGreaterThan(98);
  expect(utc.flatMap((d) => d.marks).filter((x) => x.name.includes('Sankranti'))).toHaveLength(1);
  expect(utc.flatMap((d) => d.marks).filter((x) => x.name.includes('Ekadashi'))).toHaveLength(2);
});
test('keep civil month length and mark a skipped date unavailable', () => {
  expect(lunarGrid('2024-02', 'America/New_York', defaults)).toHaveLength(29);
  expect(lunarGrid('2011-12', 'Pacific/Apia', defaults)[29].light).toBeUndefined();
});
