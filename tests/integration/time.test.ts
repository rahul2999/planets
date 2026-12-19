import { test, expect } from 'vitest';
import { search } from '../../src/locations/atlas';
import { resolveWall, validPlace, birthWindow } from '../../src/locations/time';
import { blank } from '../../src/features/birth/birth';

test('resolves civil time without using the current device offset', () => {
  expect(resolveWall('2000-01-01', '17:30', 'Asia/Kolkata')).toEqual([Date.UTC(2000, 0, 1, 12)]);
  expect(resolveWall('2020-01-01', '00:15', 'Asia/Kathmandu')).toEqual([Date.UTC(2019, 11, 31, 18, 30)]);
  expect(resolveWall('2024-03-10', '02:30', 'America/New_York')).toEqual([]);
  const ny = { name: 'NY', lat: 40, lon: -74, zone: 'America/New_York' };
  const input = { ...blank, date: '2024-11-03', time: '01:30' };
  expect(() => birthWindow(input, ny)).toThrow(/twice/);
  expect(birthWindow({ ...input, fold: 'second' }, ny).start).toEqual(Date.UTC(2024, 10, 3, 6, 30));
});
test('disambiguates cities by region and accepts local corrections', () => {
  expect(search('Springfield').length).toBeGreaterThan(1);
  expect(search('Chennai')[0].zone).toBe('Asia/Kolkata');
  expect(validPlace(search('Vienna')[0])).toBe(true);
  expect(validPlace({ ...search('Tokyo')[0], lat: 91 })).toBe(false);
});

test('an unknown time can cover a civil day with no midnight', () => {
  const zone = 'America/Sao_Paulo';
  const span = birthWindow(
    { ...blank, precision: 'Unknown', date: '2018-11-04' },
    { name: 'Test', lat: -23, lon: -46, zone },
  );
  expect(span.end - span.start).toBe(23 * 3600000 - 1000);
});

test('sky snapshots preserve the city and repeated hour when reopened', async () => {
  const { skySnapshot } = await import('../../src/features/birth/birth');
  const site = { name: 'Test', lat: 40, lon: -74, zone: 'America/New_York' };
  for (const hour of [5, 6]) {
    const at = Date.UTC(2024, 10, 3, hour, 20, 15);
    const birth = skySnapshot(site, at);
    expect(birth.time).toBe('01:20:15');
    expect(birth.fold).toBe(hour === 5 ? 'first' : 'second');
    expect(birthWindow(birth, site).start).toBe(at);
  }
});
