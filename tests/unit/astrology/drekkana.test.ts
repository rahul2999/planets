import { expect, test } from 'vitest';
import { mapping } from '../../../src/astrology/customVarga';
const previous = ['Standard', 'Somanatha', 'Cyclic', 'From natal sign', 'Modality · 1/5/9'];
const profile = (name: string) =>
  Array.from({ length: 36 }, (_, i) => Math.floor(mapping('D3', name)(10 * i + 5) / 30));
test('Parivritti and Jagannatha compared against all five previous D3 methods', () => {
  const cyclic = Array.from({ length: 36 }, (_, i) => i % 12);
  // Jagannatha table in Jyotish Digest, October–December 2009.
  const jagannatha = Array(3).fill([0, 4, 8, 9, 1, 5, 6, 10, 2, 3, 7, 11]).flat();
  expect(previous.filter((key) => profile(key).every((s, i) => s === cyclic[i]))).toEqual(['Cyclic']);
  expect(previous.filter((key) => profile(key).every((s, i) => s === jagannatha[i]))).toEqual([]);
  expect(profile('Jagannatha')).toEqual(jagannatha);
  expect(profile('Parivritti')).toEqual(cyclic);
  for (let i = 0; i < 36; i++) {
    for (const shift of [0, 2.5, 9.99999]) {
      const angle = 10 * i + shift;
      expect(mapping('D3', 'Parivritti')(angle)).toBe(mapping('D3', 'Cyclic')(angle));
      expect(mapping('D3', 'Jagannatha')(angle)).toBeCloseTo(30 * jagannatha[i] + shift * 3, 7);
    }
  }
});
