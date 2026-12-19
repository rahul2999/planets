import { test, expect } from 'vitest';
import { coordinate, clockValue } from '../../../src/features/birth/entry';
test('entry formats keep seconds and directions', () => {
  expect(clockValue('12:00 am')).toBe('00:00');
  expect(clockValue('12:01:03 PM')).toBe('12:01:03');
  expect(clockValue('23:05')).toBe('23:05');
  expect(clockValue('13:00pm')).toBe('');
  expect(coordinate('28 36 50 N', 'lat')).toBeCloseTo(28.61389);
  expect(coordinate('0° 30′ W', 'lon')).toBe(-0.5);
  expect(coordinate('75.5', 'lon')).toBe(75.5);
  expect(coordinate('28 60 N', 'lat')).toBeNaN();
  expect(coordinate('31 S', 'lon')).toBeNaN();
});
