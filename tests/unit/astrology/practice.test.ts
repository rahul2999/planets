import { test, expect } from 'vitest';
import { day, sky } from '../../../src/astrology/sky';
import { runningPeriods } from '../../../src/astrology/timing';
import { practiceNote, traditions } from '../../../src/astrology/practice';
const now = Date.UTC(2024, 3, 1);
const natal = {
  ...sky(now, { name: 'Example', lat: 0, lon: 0, zone: 'UTC' }),
  longitudes: [0, 0, 0, 0, 0, 0, 0, 0, 180],
};
test('the selected year controls exact cycle and major boundaries', () => {
  const s = { ...natal, settings: { ...natal.settings, year: 360 } };
  expect(runningPeriods(s, now - 1)).toBeUndefined();
  expect(runningPeriods(s, now)?.major.lord).toBe(8);
  expect(runningPeriods(s, now + 7 * 360 * day)?.major.lord).toBe(5);
  expect(runningPeriods(s, now + 120 * 360 * day)).toBeUndefined();
  expect(runningPeriods(natal, now + 7 * 360 * day)?.major.lord).toBe(8);
});
test('all practice entries identify a source and a separate chart fact', () => {
  for (const topic of traditions) {
    const note = practiceNote(natal, topic, now);
    expect(note.source).toBeTruthy();
    expect(note.fact).toBeTruthy();
  }
  expect(practiceNote(natal, 'Eclipses', now).fact).toMatch(/Solar.*8 Apr 2024.*18:17/);
  expect(practiceNote(natal, 'Nakshatras', now).fact).toContain('Ashvins');
  expect(practiceNote(natal, 'Doshas', now).fact).toContain('Inside');
  expect(practiceNote({ ...natal, longitudes: [10, 0.8] }, 'Doshas', now).fact).toContain('Outside');
});
