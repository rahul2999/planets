import { test, expect } from 'vitest';
import { starGuide, grahaTaras, starContext } from '../../../src/astrology/starStudy';
import { sky } from '../../../src/astrology/sky';
const site = { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' };
test('the 108 Padas connect Swati to Vayu and the Sagittarius to Pisces quarters', () => {
  expect(starGuide.flatMap((x) => x.padas)).toHaveLength(108);
  expect(starGuide[14]).toMatchObject({ name: 'Swati', lord: 'Rahu', deity: 'Vayu', gana: 'Deva' });
  expect(starGuide[14].padas.map((x) => x.navamsha)).toEqual([
    'Sagittarius',
    'Capricorn',
    'Aquarius',
    'Pisces',
  ]);
  expect(starGuide[26].deity).toBe('Pushan');
});
test('Tara counts include the starting star, wrap at Revati and repeat after nine', () => {
  const rows = grahaTaras([85, 100], 100);
  expect(rows[0]).toMatchObject({ name: 'Sampat', count: 2 });
  expect(rows[1]).toMatchObject({ name: 'Janma', count: 1 });
  expect(grahaTaras([359], 0)[0].count).toBe(2);
  expect(grahaTaras([0], 120)[0]).toMatchObject({ name: 'Janma', count: 10 });
});
test('periods follow natal Moon even when examining another division', () => {
  const chart = sky(Date.UTC(2000, 0, 1, 12), site);
  const r = starContext(chart, chart, 1, 'D9');
  expect(r.periods[0]).toBe('Rahu');
  expect(r.placements[0].hits).toContain('Major');
  expect(r.placements[1].star.name).toBe('Revati');
  expect(starContext(chart, sky(chart.at - 1, site), 1, 'D1').periods).toEqual([]);
});
