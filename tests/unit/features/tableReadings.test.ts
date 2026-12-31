import { test, expect } from 'vitest';
import {
  signReading,
  strengthReading,
  pointReading,
  lordTransit,
} from '../../../src/features/reading/scoreReadings';
import { bindus } from '../../../src/astrology/analysis';
import { transitBindus } from '../../../src/astrology/transitBindus';
import { placements } from '../../../src/features/predictions/placements';
import { occupiedTaras, taras } from '../../../src/astrology/indicators';
import { planets, sky } from '../../../src/astrology/sky';

import { taraReading } from '../../../src/features/reading/taraReadings';

test('every Tara has its own theme and an example for each planet and Lagna', () => {
  const examples = new Set<string>();
  for (const [index, tara] of taras.entries()) {
    for (const name of [...planets, 'Lagna']) {
      const reading = taraReading(index, name);
      expect(reading.name).toBe(tara);
      expect(reading.theme).toBeTruthy();
      expect(reading.example.length).toBeGreaterThan(15);
      examples.add(reading.example);
    }
  }
  expect(examples.size).toBe(90);
  expect(taraReading(4, 'Mercury')).toMatchObject({ name: 'Pratyak', theme: 'Obstacles' });
  expect(taraReading(8, 'Jupiter').example).toContain('mentor');
});

test('strength uses full precision and never invents a node or missing score', () => {
  for (let i = 0; i < 7; i++) {
    const at = strengthReading(i, { total: 300, minimum: 300 });
    expect(at).toEqual(strengthReading(i, { total: 310, minimum: 300 }));
    expect(at).not.toEqual(strengthReading(i, { total: 299.999, minimum: 300 }));
  }
  expect(strengthReading(0)).toContain('unavailable');
  for (const i of [7, 8]) expect(strengthReading(i)).toContain('no separate Shadbala');
});

test('the sign total and planet score can agree, disagree or sit at their benchmarks', () => {
  expect(pointReading(3, 4, 28)).toContain('midpoint');
  expect(pointReading(3, 0, 27)).toContain('obstacles');
  expect(pointReading(3, 3, 29)).toContain('extra work');
  expect(pointReading(3, 5, 27)).toContain('opening');
  expect(pointReading(3, 8, 29)).toContain('more easily');
  expect(pointReading(7, undefined, 25)).toContain('less support');
  expect(signReading(28, 10)).toContain('work and public roles');
});

test('Dasha cards use the same Tara as Analysis and the same raw scores as Timing on each date', () => {
  const birth = sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', zone: 'Asia/Kolkata', lat: 28.6, lon: 77.2 });
  const matrix = bindus(birth);
  const rows = occupiedTaras(birth);
  for (const p of placements(birth)) {
    const tara = rows.find((row) => row.stars.some((star) => star.occupants.some((o) => o.name === p.name)));
    expect(p.tara.name).toBe(tara?.name);
    for (const at of [birth.at, Date.UTC(2026, 11, 6), Date.UTC(2027, 9, 21)]) {
      const expected = transitBindus(birth, sky(at, birth.site, birth.settings), p.i, p.i);
      const reading = lordTransit(birth, at, p.i, matrix);
      expect(reading.sign).toBe(expected.sign);
      expect(reading.home).toBe(expected.bases[0]?.house);
      expect(reading.sav).toBe(expected.total);
      expect(reading.bav).toBe(expected.points[p.i]?.sources.length);
    }
  }
});
