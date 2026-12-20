import { test, expect } from 'vitest';
import { chartFor } from '../../../src/astrology/varga';
import { sky } from '../../../src/astrology/sky';
import { options } from '../../../src/astrology/divisions';
import { readFrom } from '../../../src/features/charts/reference';
test('any sign can become the first house without moving a body or changing the base chart', () => {
  const s = sky(0, { lat: 20, lon: 77, zone: 'UTC', name: 'Test' });
  for (const id of options) {
    const base = chartFor(s, id);
    for (let j = 0; j < 12; j++) {
      const changed = readFrom(base, j);
      expect(changed.ascendant).toBe(base.ascendant);
      expect(changed.firstHouse ?? changed.ascendant).toBe(j);
      expect(
        changed.bodies.every(
          (x, k) =>
            x.house === ((x.index - j + 12) % 12) + 1 &&
            x.position === base.bodies[k].position &&
            x.sign === base.bodies[k].sign,
        ),
      ).toBe(true);
      expect(
        changed.bodies.every(
          (b, k) => Math.abs(b.angle + 30 * j - base.bodies[k].angle - 30 * base.ascendant) < 1e-9,
        ),
      ).toBe(true);
    }
    expect(base).toEqual(chartFor(s, id));
    expect(readFrom(base, base.ascendant)).toBe(base);
    expect(() => readFrom(base, 12)).toThrow(RangeError);
  }
});
