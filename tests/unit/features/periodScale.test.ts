import { expect, test } from 'vitest';
import { extent, scale, duration } from '../../../src/features/timing/periodScale';
const a = { from: 10, to: 20 },
  b = { from: 20, to: 50 };
test('bars share an axis and the marker belongs to the new interval at its first instant', () => {
  const frame = extent([b, a]);
  expect(scale(a, frame, 20)).toEqual({ start: 0, end: 25, marker: 25, elapsed: undefined });
  expect(scale(b, frame, 20)).toEqual({ start: 25, end: 100, marker: 25, elapsed: 0 });
  expect(scale(b, b, 35)?.elapsed).toBe(50);
  expect(scale(b, frame, 50)?.marker).toBeUndefined();
});
test('clip visible intervals, ignore empty spans and show sub-minute durations', () => {
  expect(scale({ from: 0, to: 15 }, a)).toMatchObject({ start: 0, end: 50 });
  expect(scale(a, b)).toBeUndefined();
  expect(scale(a, { from: 1, to: 1 })).toBeUndefined();
  expect(duration({ from: 0, to: 1500 })).toBe('1.5 s');
});
