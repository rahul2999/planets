import { expect, test } from 'vitest';
import {
  arudhas,
  karakas,
  navatara,
  remaining,
  signAspects,
  taraBala,
} from '../../../src/astrology/indicators';
import { sky } from '../../../src/astrology/sky';

const data = {
  ...sky(0, { name: 'Test', lat: 0, lon: 0, zone: 'UTC' }),
  asc: 0,
  longitudes: [22, 42, 91, 43, 28, 69, 82, 1, 181],
};

test('reverses Rahu only in the eight-karaka scheme and flags ties', () => {
  expect(karakas(data)).toHaveLength(7);
  expect(karakas(data)[0].planet).toBe('Jupiter');
  expect(karakas(data)[1].tied).toBe(true);
  expect(karakas(data, true)[0]).toMatchObject({ code: 'AK', planet: 'Rahu', arc: 29 });
  expect(karakas(data, true)[4].code).toBe('PiK');
});
test('projects Arudha signs and corrects both ends of the source axis', () => {
  expect(arudhas(data)[0]).toMatchObject({ code: 'AL', index: 3, adjusted: true });
  expect(arudhas({ ...data, longitudes: data.longitudes.map(() => 0) })[0].index).toBe(9);
  expect(arudhas(data)[1]).toMatchObject({ index: 3, adjusted: false });
  expect(signAspects(0)).toEqual(['Leo', 'Scorpio', 'Aquarius']);
  expect(signAspects(11)).toEqual(['Gemini', 'Virgo', 'Sagittarius']);
});
test('counts lunar mansions inclusively and wraps past Revati', () => {
  expect(taraBala(359, 0)).toMatchObject({ name: 'Sampat', count: 2 });
  expect(new Set(navatara(72).flatMap((row) => row.group)).size).toBe(27);
  expect(remaining(359, 5).Tithi).toBe(50);
  expect(remaining(0, 0).Nakshatra).toBe(100);
});
