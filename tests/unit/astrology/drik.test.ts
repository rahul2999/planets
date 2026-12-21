import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import { ephemeris } from '../../../src/astrology/drik';
import { norm, sky, difference } from '../../../src/astrology/sky';
const london = { name: 'London', lat: 51.5, lon: 0, zone: 'Europe/London' };
const bytes = readFileSync('public/de440.bin');
const model = ephemeris(Uint8Array.from(bytes).buffer);
test('DE440 reproduces Horizons apparent observer quantity 31 from Earth at UTC noon', () => {
  const rows = [
    [280.3689092, 223.323786, 327.9632921, 271.8892699, 25.2530736, 241.5657794, 40.3956492],
    [281.3883885, 235.2809284, 328.7389777, 273.448193, 25.2955223, 242.7753837, 40.3766208],
  ];
  rows.forEach((ref, i) => {
    const chart = model(sky(Date.UTC(2000, 0, i + 1, 12), london));
    const errors = ref.map(
      (v, j) => Math.abs(difference(norm(chart.longitudes[j] + chart.offset), v)) * 3600,
    );
    expect(Math.max(...errors)).toBeLessThan(1);
  });
});
test('model preserves the local horizon and nodes at date limits', () => {
  for (const at of [Date.UTC(1899, 11, 31), Date.UTC(2101, 0, 1)]) {
    const base = sky(at, london, { zodiac: 'Lahiri', trueNode: true, geometric: true, topocentric: true });
    const result = model(base);
    expect(result.asc).toBe(base.asc);
    expect(result.longitudes.slice(7)).toEqual(base.longitudes.slice(7));
    expect(result.longitudes.every(Number.isFinite)).toBe(true);
  }
  expect(() => ephemeris(new ArrayBuffer(0))).toThrow();
});
