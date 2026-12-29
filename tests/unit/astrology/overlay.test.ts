import { expect, test } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { overlay } from '../../../src/astrology/overlay';
import { vargas } from '../../../src/astrology/divisions';
const data = sky(0, { lat: 0, lon: 0, name: 'Test', zone: 'UTC' });
const first = { ...data, asc: 331, longitudes: [1, 31, ...data.longitudes.slice(2)] };
const second = { ...data, asc: 30, longitudes: [0, 30, ...data.longitudes.slice(2)] };
test('Pisces D1 against Taurus D9, changing reference preserves both ascendants and all planets', () => {
  const a = overlay(first, second, 'D1', 'D9', false);
  const b = overlay(first, second, 'D1', 'D9', true);
  expect(a.cells[0].house).toBe(2);
  expect(b.cells[0].house).toBe(4);
  expect(a.cells[0].a[0].name).toBe('Sun');
  expect(a.cells[0].b[0].name).toBe('Sun');
  expect(a.cells[11].a[0].name).toBe('Asc');
  expect(b.cells[9].b[0].name).toBe('Asc');
  expect(a.left).toEqual(b.left);
  expect(a.right).toEqual(b.right);
});
test('all divisions retain twenty labelled points including crowded signs', () => {
  for (const id of vargas) {
    const { cells } = overlay(first, { ...second, asc: 0, longitudes: Array(9).fill(0) }, id, 'D1', false);
    expect(cells.flatMap((c) => c.a)).toHaveLength(10);
    expect(cells[0].b).toHaveLength(10);
    expect(cells[0].b[0].star).toMatchObject({ name: 'Ashwini', pada: 1 });
  }
});
