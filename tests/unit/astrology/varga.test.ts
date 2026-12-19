import { expect, test } from 'vitest';
import { options } from '../../../src/features/charts/layout';
import { chartFor, divide } from '../../../src/astrology/varga';
import { sky } from '../../../src/astrology/sky';

test('division starts and unequal D30 boundaries follow sign and parity', () => {
  expect(divide(0, 'D2')).toBe(120);
  expect(divide(15, 'D2')).toBe(90);
  expect(divide(30, 'D2')).toBe(90);
  expect(divide(30, 'D9')).toBe(270);
  expect(divide(5, 'D30')).toBe(300);
  expect(divide(42, 'D30')).toBe(330);
  expect(divide(30, 'D10')).toBe(270);
  for (const id of options) {
    for (let degree = 0; degree < 360; degree += 0.25) {
      const n = divide(degree, id);
      if (!(n >= 0 && n < 360)) throw new Error(id + ' at ' + degree);
    }
  }
});

test('Moon chart moves the first house without changing the zodiac', () => {
  const s = sky(0, { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
  const natal = chartFor(s, 'D1');
  const moon = chartFor(s, 'Moon');
  expect(moon.bodies[1].house).toBe(1);
  expect(moon.bodies.map((b) => b.index)).toEqual(natal.bodies.map((b) => b.index));
});

test('Surya chart keeps the Sun in the first house', () => {
  const data = sky(0, { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
  expect(chartFor(data, 'Sun').bodies[0].house).toBe(1);
});
