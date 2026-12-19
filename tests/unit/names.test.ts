import { expect, test } from 'vitest';
import { languages, labels } from '../../src/features/charts/names';
import { options } from '../../src/astrology/divisions';
import { planets } from '../../src/astrology/sky';
test('every chart language has all planet, sign and division names', () => {
  for (const l of languages) {
    const n = labels(l);
    expect(new Set(planets.map(n.planet)).size).toBe(9);
    expect(new Set(Array.from({ length: 12 }, (_, i) => n.sign(i))).size).toBe(12);
    for (const id of options) expect(n.division(id)).toMatch(n.native ? /^[^a-zA-Z]+$/ : /^[A-Z]/);
  }
  expect(labels('Hindi').division('D9')).toBe('नवांश');
  expect(labels('Sanskrit').planet('Mars')).toBe('Mangala');
  expect(labels('Tamil').sign(0)).toBe('மேஷம்');
});
