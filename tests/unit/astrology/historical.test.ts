import { test, expect } from 'vitest';
import { historical, civilDay, civilFromDay, type CivilDate } from '../../../src/astrology/historical';
const date: CivilDate = { year: 2000, month: 1, day: 1, era: 'CE', calendar: 'Gregorian' };
test('Julian day zero, J2000 and the reform share a continuous day scale', () => {
  const epoch = historical({ ...date, year: 4713, era: 'BCE', calendar: 'Julian' }, '12:00', 0, 0, 0);
  expect(epoch?.jd).toBe(0);
  expect(historical(date, '17:30:00', 330, 28, 77)?.jd).toBe(2451545);
  const last = civilDay({ ...date, year: 1582, month: 10, day: 4, calendar: 'Julian' });
  expect(last).toBe(2299160);
  expect(civilFromDay(2299161, 'Gregorian')).toMatchObject({ year: 1582, month: 10, day: 15 });
});
test('both calendars round-trip through all years with no civil year zero', () => {
  for (const calendar of ['Gregorian', 'Julian'] as const)
    for (const era of ['BCE', 'CE'] as const)
      for (let year = 1; year <= 5400; year++) {
        const input = { year, calendar, era, month: (year % 12) + 1, day: 28 };
        const j = civilDay(input);
        if (j === undefined) throw Error('Unexpected invalid date');
        expect(civilFromDay(j, calendar)).toEqual(input);
      }
  const a = civilDay({ ...date, year: 1, month: 12, day: 31, era: 'BCE' });
  expect(civilDay({ ...date, year: 1 })).toBe(Number(a) + 1);
});
test('reject invalid days, offset, year and coordinates', () => {
  const leap = { ...date, year: 1900, month: 2, day: 29 };
  expect(civilDay(leap)).toBeUndefined();
  expect(civilDay({ ...leap, calendar: 'Julian' })).toBeDefined();
  expect(civilDay({ ...date, year: 0 })).toBeUndefined();
  expect(civilDay({ ...date, year: 5401 })).toBeUndefined();
  expect(historical(date, '24:00', 0, 0, 0)).toBeUndefined();
  expect(historical(date, '12:00', 900, 0, 0)).toBeUndefined();
  expect(historical(date, '12:00', 0, 90, 0)).toBeUndefined();
});
test('the model returns finite values at each range limit', () => {
  for (const era of ['BCE', 'CE'] as const)
    for (const calendar of ['Julian', 'Gregorian'] as const) {
      const x = historical({ ...date, year: 5400, era, calendar }, '00:00', 0, 28, 77);
      expect(x?.data.longitudes).toHaveLength(9);
      expect(x?.data.asc).toBeGreaterThanOrEqual(0);
    }
});
