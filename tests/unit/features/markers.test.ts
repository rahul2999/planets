import { expect, test } from 'vitest';
import { markerAngles, markerPitch } from '../../../src/features/charts/markers';

test('wheel labels stay separate across Aries and in a crowded sign', () => {
  for (const input of [
    [359, 0, 1, 2, 3, 4, 5, 6, 7],
    Array(9).fill(1),
    Array(12).fill(1),
    [0, 30, 120, 120, 180, 185, 225, 270, 270],
  ]) {
    const angles = markerAngles(input)
      .map((v) => (v + 360) % 360)
      .sort((a, b) => a - b);
    expect(angles).toHaveLength(input.length);
    angles.forEach((angle, i) => {
      expect(angle - (i ? angles[i - 1] : angles[angles.length - 1] - 360)).toBeGreaterThanOrEqual(13.99);
    });
  }
});

test('crowded sign labels leave room for every row in a chart with outer planets', () => {
  for (let count = 3; count <= 12; count++) {
    const rows = Math.ceil(count / 3);
    for (const side of [true, false]) {
      for (const east of [true, false]) {
        const pitch = markerPitch(count, true, side, east);
        expect(rows * pitch).toBeLessThanOrEqual(54);
        expect(pitch * 3).toBeLessThanOrEqual(side || east ? 66 : 90);
      }
    }
    expect(rows * markerPitch(count, false, false, false)).toBeLessThanOrEqual(72);
  }
});
