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

test('23 standard divisions, alternate orders and custom offsets preserve fractions', async () => {
  const { vargas } = await import('../../../src/astrology/divisions');
  const { mapping, custom, variants } = await import('../../../src/astrology/customVarga');
  expect(vargas).toHaveLength(23);
  expect(Math.floor(divide(71, 'D11') / 30)).toBe(2);
  expect(Math.floor(divide(229, 'D11') / 30)).toBe(11);
  expect(mapping('D2', 'Kashinatha')(55)).toBe(200);
  expect(mapping('D2', 'Kashinatha')(258)).toBe(246);
  expect(custom(32, 7, 'Natal', 'Odd/even · 1/7')).toBe(224);
  expect(custom(359, 300)).toBe(60);
  expect(() => custom(0, 301)).toThrow();
  expect(divide(33.1, 'D108')).toBeCloseTo(divide(divide(33.1, 'D9'), 'D12'));
  for (const id of vargas)
    for (const m of variants[id] ?? []) {
      const map = mapping(id, m);
      for (let i = 0; i < 360; i += 0.5) if (!(map(i) >= 0 && map(i) < 360)) throw Error(m);
    }
});

test('Nakshatras follow the unrounded longitude of each division', async () => {
  const { chartNakshatras } = await import('../../../src/astrology/varga');
  const chart = sky(0, { name: 'Test', zone: 'UTC', lat: 0, lon: 0 });
  const projected = chartNakshatras({ ...chart, asc: 0, longitudes: [13.33332, 13.33334, 359.99999] }, 'D1');
  expect(projected.lagna.name).toBe('Ashwini');
  expect(projected.bodies.map((x) => [x.name, x.pada])).toEqual([
    ['Ashwini', 4],
    ['Bharani', 1],
    ['Revati', 4],
  ]);
  expect(chartNakshatras({ ...chart, asc: 5 }, 'D9').lagna).toMatchObject({
    name: 'Rohini',
    pada: 2,
    lord: 'Moon',
  });
});

test('the Hora and division examples retain each occupied fraction', async () => {
  const { mapping } = await import('../../../src/astrology/customVarga');
  expect(mapping('D2', 'Kashinatha')(55 + 16 / 60)).toBeCloseTo(200 + 32 / 60);
  expect(mapping('D2', 'Kashinatha')(258 + 53 / 60)).toBeCloseTo(247 + 46 / 60);
  for (const [id, inputs, result] of [
    ['D3', [63, 79, 81], [2, 6, 10]],
    ['D4', [33, 41, 56], [1, 4, 10]],
    ['D8', [70, 229], [6, 1]],
    ['D9', [71, 229], [9, 8]],
    ['D11', [71, 229], [2, 11]],
    ['D5', [0, 6, 12, 18, 24, 30, 36, 42, 48, 54], [0, 10, 8, 2, 6, 1, 5, 11, 9, 7]],
    ['D30', [0, 5, 10, 18, 25, 30, 35, 42, 50, 55], [0, 10, 8, 2, 6, 1, 5, 11, 9, 7]],
  ] as const)
    expect(
      inputs.map((x) => Math.floor(divide(x, id) / 30)),
      id,
    ).toEqual(result);
});
test('worked Taurus 17 degrees 30 minutes checks every method in menu order', async () => {
  const { mapping, variants } = await import('../../../src/astrology/customVarga');
  const rows = {
    D2: [4, 6, 3, 7, 2, 2],
    D3: [5, 1, 7, 4, 2, 5],
    D4: [7, 6],
    D5: [11, 7],
    D8: [0, 5],
    D9: [2, 6, 0],
    D11: [5, 6],
    D30: [11, 11, 6],
    D81: [8, 6],
    D108: [5, 0],
  };
  for (const id of Object.keys(rows) as (keyof typeof rows)[]) {
    const modes = ['Standard', ...(variants[id] ?? [])];
    expect(
      modes.map((mode) => Math.floor(mapping(id, mode)(47.5) / 30)),
      id,
    ).toEqual(rows[id]);
  }
});
test('Somanatha runs the six odd and six even signs in opposite directions', async () => {
  const { mapping } = await import('../../../src/astrology/customVarga');
  const f = mapping('D3', 'Somanatha');
  for (const [sign, first] of [0, 8, 3, 11, 6, 2, 9, 5, 0, 8, 3, 11].entries()) {
    for (let part = 0; part < 3; part++) {
      const value = 30 * sign + part * 10;
      expect(f(value)).toBe(((first + (sign % 2 ? -part : part) + 12) % 12) * 30);
      expect(f(value + 5) % 30).toBe(15);
    }
  }
  for (let s = 0; s < 12; s++)
    for (let i = 1; i < 11; i++) {
      const x = s * 30 + (30 * i) / 11;
      expect(divide(x, 'D11')).toBeCloseTo(((i - s + 12) % 12) * 30);
      expect(Math.floor(divide(x - 1e-7, 'D11') / 30)).toBe((i - s + 11) % 12);
    }
});
