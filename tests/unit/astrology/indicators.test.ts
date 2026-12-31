import { expect, test } from 'vitest';
import {
  arudhas,
  karakas,
  navatara,
  occupiedTaras,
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

test('only the requested house rulers change, including across the ascendant', () => {
  const chart = { ...data, asc: 210 };
  const standard = arudhas(chart);
  const co = arudhas(chart, 'Co-rulers');
  const extra = arudhas(chart, 'Extended');
  expect(standard).toEqual(arudhas(chart, 'Standard'));
  expect(co[0]).toMatchObject({ code: 'AL', source: 7, lord: 8, index: 5, house: 11 });
  expect(co[3]).toMatchObject({ source: 10, lord: 7, index: 2 });
  expect(co.filter((r, i) => r.lord !== standard[i].lord)).toHaveLength(2);
  expect(extra.filter((r, i) => r.lord !== co[i].lord).map((r) => [r.source, r.lord])).toEqual([
    [11, 8],
    [1, 1],
    [5, 7],
  ]);
  expect(extra[6]).toMatchObject({ source: 1, lord: 1, index: 10, adjusted: true });
  expect(arudhas(data, 'Extended')[11]).toMatchObject({ code: 'UL', lord: 8, index: 1 });
});

test('Navatara groups shared stars and wraps from Revati to Ashwini with each Pada', () => {
  const rows = occupiedTaras({ longitudes: [359, 348, 0, 14, 11, 120, 239, 125, 305], asc: 359.5 });
  const stars = rows.flatMap((row) => row.stars);
  expect(stars).toHaveLength(27);
  expect(rows[0].stars[0]).toMatchObject({
    name: 'Revati',
    count: 1,
    occupants: [
      { name: 'Sun', pada: 4 },
      { name: 'Moon', pada: 1 },
      { name: 'Lagna', pada: 4 },
    ],
  });
  expect(rows[1].stars[0]).toMatchObject({
    name: 'Ashwini',
    count: 2,
    occupants: [
      { name: 'Mars', pada: 1 },
      { name: 'Jupiter', pada: 4 },
    ],
  });
  expect(stars.flatMap((s) => s.occupants)).toHaveLength(10);
  expect(rows[1].stars[1].occupants[0].name).toBe('Venus');
});
