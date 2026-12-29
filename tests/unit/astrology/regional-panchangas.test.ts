import { expect, test } from 'vitest';
import { limbs } from '../../../src/astrology/calendar';
import { samples, editions, titles, cityChecks } from '../../../src/astrology/regionalPanchangas';
import { printedClock } from '../../../src/astrology/printedEntry';

test('all six online city tables have consistent sunrise positions and four endings', () => {
  expect(titles).toHaveLength(7);
  for (const title of titles) {
    const city = editions[title].city;
    if (city === 'Mainpuri') continue;
    for (const sample of samples) {
      const result = cityChecks(city, sample, 'Tables', 'Mercury +16');
      if (result.kind !== 'daily') throw Error(city);
      const { positions, endings } = result;
      const names = limbs(positions[0].reference, positions[1].reference);
      expect(endings.map((r) => r.expected)).toEqual(Object.values(names));
      expect(positions).toHaveLength(2);
      expect(Math.abs(positions[0].offset)).toBeLessThan(0.25);
      expect(Math.abs(positions[1].offset)).toBeLessThan(5);
      for (const r of endings) {
        expect(r.name).toBe(r.expected);
        expect(r.offset).toBeGreaterThan(-8.1);
        expect(r.offset).toBeLessThan(-1);
      }
      expect(endings).toHaveLength(4);
    }
  }
});
test('Mainpuri uses a separate apparent sunrise comparison without imported Tithi values', () => {
  for (const sample of samples) {
    const result = cityChecks('Mainpuri', sample, 'Tables', 'Original');
    if (result.kind !== 'solar' || result.offset === null) throw Error(sample.date);
    expect(result.rise).toBe(['05:28', '05:42', '07:00'][samples.indexOf(sample)]);
    expect(Math.abs(result.offset)).toBeLessThan(2);
    expect(result.predictions).toHaveLength(4);
    expect(result).not.toHaveProperty('endings');
  }
});
test('local rounding and night rollover survive changes of model', () => {
  for (const [city, i, part, time] of [
    ['Patna', 0, 0, '13:34:00'],
    ['Raipur', 0, 0, '13:33:00'],
    ['Jagannath Puri', 1, 2, '22:57:00'],
    ['Gaya', 2, 1, '02:45:00 +1'],
  ] as const) {
    const result = cityChecks(city, samples[i], 'Epicycles', 'Original');
    if (result.kind !== 'daily') throw Error(city);
    expect(printedClock(result.endings[part].reference, samples[i].date)).toBe(time);
  }
});
