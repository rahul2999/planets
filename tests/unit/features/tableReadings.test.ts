import { test, expect } from 'vitest';
import { planets } from '../../../src/astrology/sky';
import { taras } from '../../../src/astrology/indicators';
import { taraReading } from '../../../src/features/reading/taraReadings';

test('every Tara has its own theme and an example for each planet and Lagna', () => {
  const examples = new Set<string>();
  for (const [index, tara] of taras.entries()) {
    for (const name of [...planets, 'Lagna']) {
      const reading = taraReading(index, name);
      expect(reading.tara).toBe(tara);
      expect(reading.theme).toBeTruthy();
      expect(reading.example.length).toBeGreaterThan(15);
      examples.add(reading.example);
    }
  }
  expect(examples.size).toBe(90);
  expect(taraReading(4, 'Mercury')).toMatchObject({ tara: 'Pratyak', theme: 'Obstacles' });
  expect(taraReading(8, 'Jupiter').example).toContain('mentor');
});
