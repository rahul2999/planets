import { test, expect } from 'vitest';
import { bhuta, dinaVela, lunarVela } from '../../../src/astrology/elementCycles';
import { calendar } from '../../../src/astrology/calendar';
import { defaults } from '../../../src/astrology/sky';
const hours = calendar(
  Date.UTC(2025, 5, 8, 6),
  { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' },
  defaults,
).horas;
test('Iyer Sunday starts with 18 minutes of Fire, reverses after 90 minutes and resets at sunrise', () => {
  const slots = bhuta(hours);
  expect(slots[0][0]).toBe('Fire · Aroha');
  expect(slots[0][2] - slots[0][1]).toBe(18 * 60000);
  expect(slots[5]).toEqual(['Water · Avaroha', slots[0][1] + 90 * 60000, slots[0][1] + 102 * 60000]);
  expect(slots.at(-1)?.[2]).toBe(hours[23][2]);
  expect(bhuta([])).toEqual([]);
});
test('Dina Vela starts Tamas on Sunday and Chandra Vela resets by Nakshatra', () => {
  const slots = dinaVela(hours);
  expect(slots).toHaveLength(16);
  expect(slots.slice(0, 3).map((s) => s[0])).toEqual([
    'Dina Vela · Tamas',
    'Dina Vela · Sattva',
    'Dina Vela · Rajas',
  ]);
  expect(slots[8][1]).toBe(hours[12][1]);
  expect(lunarVela(13.33)).toBe(36);
  expect(lunarVela(360 / 27)).toBe(1);
});
