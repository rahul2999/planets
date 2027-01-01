import { expect, test } from 'vitest';
import { chartHouses } from '../../../src/astrology/houses';
import { defaults, displayPositions, mansion, planets, sky, spatial } from '../../../src/astrology/sky';
import { chartFor, chartNakshatras, divide } from '../../../src/astrology/varga';
import { positionsCSV } from '../../../src/downloads/reports';

const site = { name: 'Test', zone: 'UTC', lat: 28, lon: 77 };
const at = Date.UTC(2000, 0, 1, 12);

test('outer placements follow the local ephemeris without altering the nine grahas', () => {
  for (const settings of [defaults, { ...defaults, geometric: true, topocentric: true }]) {
    const data = sky(at, site, settings);
    const original = structuredClone(data);
    const points = displayPositions(data, true);
    expect(data).toEqual(original);
    expect(displayPositions(data, false)).toBe(data);
    expect(chartFor(data, 'D1').bodies).toHaveLength(9);
    expect(planets).toHaveLength(9);
    const ephemeris = spatial(data).slice(-3);
    expect(points.longitudes.slice(9)).toEqual(ephemeris.map((p) => p.longitude));
    expect(points.latitudes.slice(9)).toEqual(ephemeris.map((p) => p.latitude));
    expect(points.speed.slice(9)).toEqual(ephemeris.map((p) => p.longitudeRate));
    expect(points.declination.slice(9).every((v) => Math.abs(v) < 90)).toBe(true);
    for (const id of ['D1', 'D9', 'D30', 'Moon'] as const) {
      const chart = chartFor(points, id);
      expect(chart.bodies.slice(0, 9)).toEqual(chartFor(data, id).bodies);
      const stars = chartNakshatras(points, id);
      ephemeris.forEach((p, i) => {
        const angle = divide(p.longitude, id);
        expect(chart.bodies[i + 9]).toMatchObject({
          name: p.body,
          index: Math.floor(angle / 30),
          retrograde: p.longitudeRate < 0,
        });
        expect(stars.bodies[i + 9]).toEqual(mansion(angle));
      });
    }
  }
});

test('positions CSV uses the selected house system and visible bodies', () => {
  const data = sky(at, site, { ...defaults, houses: 'Equal', reference: 'Moon' });
  const points = displayPositions(data, true);
  const rows = positionsCSV(data, points).trim().split('\r\n');
  expect(rows.slice(0, 10)).toEqual(positionsCSV(data).trim().split('\r\n'));
  expect(rows.slice(10).map((row) => row.split(',')[0])).toEqual(['Uranus', 'Neptune', 'Pluto']);
  for (const [i, row] of rows.slice(1).entries()) {
    const house = chartHouses(data, points.longitudes).find((h) => h.occupants.includes(i));
    expect(row.split(',')[2]).toBe(String(house?.number));
  }
});
