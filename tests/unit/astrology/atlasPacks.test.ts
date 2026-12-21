import { gunzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';
import { test, expect } from 'vitest';
import packs from '../../../src/locations/packs.json';
import { packSearch } from '../../../src/locations/packSearch';
test('country pack manifest and coverage', () => {
  let other = 0;
  for (const [code, [n, size]] of Object.entries(packs)) {
    expect(statSync('public/places/' + code + '.bin').size).toBe(size);
    if (code !== 'US') other += n;
  }
  expect(other).toBeGreaterThan(2000000);
  expect(packs.US[0]).toBeGreaterThan(500000);
  const lookup = packSearch(gunzipSync(readFileSync('public/places/AD.bin')).toString(), 'Andorra');
  expect(lookup('xixerella')[0].place).toEqual({
    name: 'Xixerella, La Massana, Andorra',
    zone: 'Europe/Andorra',
    lat: 42.55327,
    lon: 1.48736,
  });
});
test('accented names, ASCII aliases, regions and landmark labels', () => {
  const find = packSearch('Tōwn\tVillage\tWest\t1\t2\tUTC\tSCH\nTown\t\tEast\t1\t2\tUTC\tPPL', 'Country');
  expect(find('town')).toHaveLength(2);
  expect(find('village')[0].category).toBe('School');
  expect(find('town, east')[0].category).toBe('Populated place');
});
