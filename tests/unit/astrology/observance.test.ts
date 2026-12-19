import { expect, test } from 'vitest';
import { defaults } from '../../../src/astrology/sky';
import { calendar } from '../../../src/astrology/calendar';
import { observance } from '../../../src/astrology/observance';
const site = { name: 'Test', lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata' };
function at(d: number) {
  const date = Date.UTC(2024, 3, d, 6, 30);
  return observance(date, site, defaults, calendar(date, site, defaults).horas);
}
test('the Chaitra year changes at conjunction and solar ingress marks the local day', () => {
  expect(at(8).marks).toContain('Krishna Amavasya');
  expect(at(8).facts.Samvatsara).toBe('Shobhakrit');
  expect(at(9).facts.Samvatsara).toBe('Krodhi');
  expect(at(13).marks).toContain('Aries Sankranti');
});
test('Tuesday includes night Dur Muhurta and solar and lunar periods have positive lengths', () => {
  const times = at(9).windows;
  expect(times.filter(([n]) => n === 'Dur Muhurta')).toHaveLength(2);
  expect(times.every(([, a, b]) => a < b)).toBe(true);
  expect(times.some(([n]) => n === 'Amrit Kalam')).toBe(true);
});
