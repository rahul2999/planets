import { test, expect } from 'vitest';
import { sky } from '../../../src/astrology/sky';
import { age, measures } from '../../../src/astrology/measures';
import { shadbala } from '../../../src/astrology/strength';
import { vargaScores, lessons, pachaka, vulnerable, dwadasa, sayanadi } from '../../../src/astrology/study';
const s = sky(0, { lat: 28, lon: 77, zone: 'UTC', name: 'Test' });
test('all four schemes sum to twenty and preserve the existing report', () => {
  const rows = shadbala(s);
  if (!rows) throw Error();
  for (const r of rows) {
    const scores = vargaScores(s, r.i);
    expect(scores.map((a) => a.details.length)).toEqual([6, 7, 10, 16]);
    for (const x of scores) expect(x.details.reduce((a, b) => a + b.weight, 0)).toEqual(20);
    expect(scores[3].total).toBeCloseTo(measures(s, r).vimshopaka);
    expect(dwadasa(s, r.i)).toHaveLength(12);
  }
  expect(vargaScores(s, 0, 'compound', false)).not.toEqual(vargaScores(s, 0));
});
test('even signs reverse ages and zero Sayanadi remainder means Nidra', () => {
  expect([0, 6, 30, 54].map(age)).toEqual(['Bala', 'Kumara', 'Mrita', 'Bala']);
  const natal = { ...s, asc: 0, longitudes: s.longitudes.map(() => 0) };
  expect(sayanadi(natal, 0, -9 * 1440000)).toBe('Nidra');
  expect(sayanadi(natal, 0, undefined)).toBe('Unavailable');
});
test('count sign offsets across Pisces and show specific aspect and ownership rules', () => {
  const d = { ...s, asc: 0, longitudes: [330, 30, 0, 90, 120, 150, 120, 240, 60] };
  expect(pachaka(d, 0)[0]).toEqual(['Pachaka', 'Saturn', '6', 'Leo', 'Yes', 'Leo']);
  expect(vulnerable(d)[0]).toEqual(['Sun', 'Yes', '12', '5', '12']);
  expect(
    lessons(d, 2)
      .filter((x) => x.graha)
      .map((x) => x.h),
  ).toEqual([4, 7, 8]);
  expect(lessons(d, 3)[5].dignity).toBe('Own · Exalted · Moolatrikona');
});
import { amsa } from '../../../src/astrology/amsa';
test('discrete rulers reverse for even signs and follow unequal trimsamsas', () => {
  expect([0, 29.5, 30, 59.5].map((a) => amsa(a, 'D60'))).toEqual([
    'Ghora',
    'Chandrarekha',
    'Chandrarekha',
    'Ghora',
  ]);
  expect([4.99, 5, 18, 35, 42].map((a) => amsa(a, 'D30'))).toEqual([
    'Agni',
    'Vayu',
    'Kubera',
    'Kubera',
    'Indra',
  ]);
  expect(amsa(58.5, 'D20')).toBe('Aparajita');
});
