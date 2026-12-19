import { expect, test } from 'vitest';
import { markerAngles } from '../../../src/features/charts/markers';

test('wheel labels stay separate across Aries and in a crowded sign', () => {
  for (const input of [
    [359, 0, 1, 2, 3, 4, 5, 6, 7],
    Array(9).fill(1),
    [0, 30, 120, 120, 180, 185, 225, 270, 270],
  ]) {
    const angles = markerAngles(input)
      .map((v) => (v + 360) % 360)
      .sort((a, b) => a - b);
    expect(angles).toHaveLength(9);
    angles.forEach((angle, i) => {
      expect(angle - (i ? angles[i - 1] : angles[8] - 360)).toBeGreaterThanOrEqual(13.99);
    });
  }
});
