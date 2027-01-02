import { test, expect } from 'vitest';
import {
  practice,
  initialQuery,
  matchingPlacements,
  researchSky,
} from '../../../src/features/research/research';
import { validBirth } from '../../../src/features/birth/birth';

test('fictional charts use ordinary birth calculations with repeatable filters', () => {
  for (const b of practice) {
    expect(validBirth(b)).toBe(true);
    expect(researchSky(b)).toBeDefined();
  }
  expect(researchSky({ ...practice[0], time: '', precision: 'Unknown' })).toBeUndefined();
  const data = researchSky(practice[0]);
  if (!data) throw Error();
  const moon = { ...initialQuery, body: 'Moon' };
  const swati = matchingPlacements(data, { ...moon, star: 'Swati' });
  expect(swati).toHaveLength(1);
  const d9 = matchingPlacements(data, { ...moon, division: 'D9', star: 'Revati' });
  expect(d9).toHaveLength(1);
  expect(d9[0].role?.code).toBe(swati[0].role?.code);
  expect(matchingPlacements(data, { ...moon, star: 'Swati', division: 'D9' })).toHaveLength(0);
  expect(matchingPlacements(data, { ...moon, pada: String((swati[0].star.pada % 4) + 1) })).toHaveLength(0);
});
test('all criteria must describe one planet and Rahu is reversed only in the eight-body scheme', () => {
  const s = researchSky(practice[1]);
  if (!s) throw Error();
  const data = { ...s, longitudes: [22, 42, 91, 43, 28, 69, 82, 1, 181] };
  const ak = { ...initialQuery, role: 'AK' };
  expect(matchingPlacements(data, ak)[0].planet).toBe('Jupiter');
  expect(matchingPlacements(data, { ...ak, star: 'Ashwini' })).toHaveLength(0);
  expect(matchingPlacements(data, { ...ak, eight: true, body: 'Rahu', pada: '1' })[0].role?.arc).toBe(29);
  expect(matchingPlacements(data, { ...ak, eight: true, body: 'Ketu' })).toHaveLength(0);
  expect(matchingPlacements(data, { ...initialQuery, body: 'Ketu' })).toHaveLength(1);
});
