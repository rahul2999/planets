import { test, expect } from 'vitest';
import { birds, activity, birthBird } from '../../../src/astrology/pakshi';
test('birth groups reverse with the fortnight and include the last star', () => {
  expect(birthBird(0, 1).bird).toBe('Vulture');
  expect(birthBird(0, 180).waxing).toBe(false);
  expect(birthBird(0, 359).bird).toBe('Vulture');
  expect(birthBird(0, 192).bird).toBe('Crow');
  expect(birthBird(0, 70).bird).toBe('Owl');
});
test('Narasimhan summary examples and all five activities across both halves', () => {
  expect(activity('Crow', 1, true, 0)).toBe('Walking');
  expect(activity('Crow', 1, true, 1)).toBe('Ruling');
  expect(activity('Vulture', 0, false, 5)).toBe('Eating');
  expect(activity('Vulture', 0, false, 9)).toBe('Ruling');
  for (const bird of birds)
    for (let d = 0; d < 7; d++)
      for (const waxing of [true, false])
        for (const shift of [0, 5]) {
          const set = new Set(Array.from({ length: 5 }, (_, i) => activity(bird, d, waxing, i + shift)));
          expect(set.size).toBe(5);
          expect(set).toContain('Ruling');
        }
});
