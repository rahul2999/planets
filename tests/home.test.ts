import { expect, test } from 'vitest';
import { blank, validBirth } from '../src/birth';
import { daylight, findPlaces, localDate, places } from '../src/places';

test('rejects invalid dates, times, reversed ranges and empty places', () => {
  const birth = { ...blank, place: 'Example', date: '2000-02-29', time: '00:00' };
  expect(validBirth(birth)).toBe(true);
  for (const change of [{ date: '2001-02-29' }, { time: '24:00' }, { place: ' ' },
    { precision: 'Time range', end: '00:00' }, { date: 3 }, { precision: 'Unknown' }]) {
    expect(validBirth({ ...birth, ...change })).toBe(false);
  }
  expect(validBirth({ ...birth, precision: 'Unknown', time: '' })).toBe(true);
});

test('uses the selected local day across date changes and never guesses a missing city', () => {
  const at = new Date('2025-01-01T23:00Z');
  expect(localDate(at, 'Asia/Kolkata')).toBe(Date.UTC(2025, 0, 2));
  expect(localDate(at, 'America/New_York')).toBe(Date.UTC(2025, 0, 1));
  expect(findPlaces('Bangalore')[0].name).toContain('Bengaluru');
  expect(findPlaces('sao paulo')).toHaveLength(1);
  expect(findPlaces('Atlantis')).toHaveLength(0);
});

test('solar estimates follow the seasons and allow polar day or night', () => {
  const london = findPlaces('London')[0];
  const summer = new Date('2025-06-21T12:00Z');
  const winter = new Date('2025-12-21T12:00Z');
  expect(daylight(summer, london)!.sunrise.getUTCHours()).toBe(3);
  expect(daylight(winter, london)!.sunrise.getUTCHours()).toBe(8);
  expect(daylight(summer, { ...london, lat: 89 })).toBeNull();
  for (const city of places) {
    const { sunrise, sunset } = daylight(summer, city)!;
    expect(localDate(sunrise, city.zone)).toBe(localDate(summer, city.zone));
    expect(sunrise < sunset).toBe(true);
  }
});
