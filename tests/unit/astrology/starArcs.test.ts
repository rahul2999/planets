import { expect, test } from 'vitest';
import { starSchemes, compareStars } from '../../../src/astrology/starArcs';
import { star28, ring } from '../../../src/astrology/points';
test('Garga and Brahma Siddhanta use different unequal periods', () => {
  expect(compareStars(22).map((r) => r.name)).toEqual(['Bharani', 'Bharani', 'Krittika', 'Krittika']);
  expect(starSchemes.Garga[6].end).toBeCloseTo(93 + 20 / 60);
  expect(starSchemes['Brahma Siddhanta'][1].end).toBeCloseTo(19 + 45 / 60 + 52.5 / 3600);
  for (const rows of Object.values(starSchemes)) {
    expect(rows.at(-1)?.end).toBe(360);
    expect(rows.every((r, i) => !i || r.end > rows[i - 1].end)).toBe(true);
  }
});
test('the two Abhijit spans differ at both edges and exclude the end', () => {
  const boundaries = starSchemes['Brahma Siddhanta'];
  expect(boundaries[20].end).toBeCloseTo(276 + 42 / 60 + 15 / 3600);
  expect(boundaries[21].end).toBeCloseTo(280 + 56 / 60 + 30 / 3600);
  expect(compareStars(276.68).map((r) => r.name)).toEqual([
    'Uttara Ashadha',
    'Abhijit',
    'Uttara Ashadha',
    'Uttara Ashadha',
  ]);
  expect(compareStars(280.91)[3].name).toBe('Abhijit');
  expect(compareStars(boundaries[21].end)[3].name).toBe('Shravana');
  for (const r of starSchemes['Abhijit 28'].slice(0, -1)) {
    for (const v of [r.end - 1e-6, r.end + 1e-6]) expect(compareStars(v)[1].name).toBe(ring[star28(v)]);
  }
});
