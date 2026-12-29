import { test, expect } from 'vitest';
import { debilitationChecks, combinations } from '../../../src/astrology/analysis';
import { guidance } from '../../../src/astrology/guidance';
import { sky } from '../../../src/astrology/sky';
const chart = {
  ...sky(0, { lat: 0, lon: 0, name: 'Test', zone: 'UTC' }),
  asc: 0,
  longitudes: [185, 41, 61, 111, 210, 91, 80, 1, 181],
};
test('the occupied ruler can cancel solar debilitation from Lagna or Moon', () => {
  for (const [venus, match] of [
    [91, true],
    [130, true],
    [150, false],
  ] as const) {
    const s = { ...chart, longitudes: chart.longitudes.map((v, i) => (i === 5 ? venus : v)) };
    const sun = debilitationChecks(s).find((r) => r.planet === 0);
    expect(sun?.checks[0].qualifies).toBe(match);
    expect(guidance(s, 'D1', 'Cancellations', false).facts[0].title).toBe(
      'Sun · ' + (match ? 'Cancellation found' : 'No angular support'),
    );
    expect(
      combinations(s)
        .find((r) => r[0] === 'Neecha Bhanga')?.[3]
        ?.includes(0),
    ).toBe(match);
  }
});
test('a nodal conjunction only appears for the involved node', () => {
  expect(guidance(chart, 'D1', 'Ketu', false).facts.some((r) => r.title === 'Grahan combination')).toBe(true);
  expect(guidance(chart, 'D1', 'Rahu', false).facts.some((r) => r.title === 'Grahan combination')).toBe(
    false,
  );
});
test('carry the same ranked natal Karaka to D9 including Rahu in the eight-body scheme', () => {
  const s = { ...chart, longitudes: [22, 42, 91, 43, 28, 69, 82, 1, 181] };
  expect(guidance(s, 'D9', 'Atmakaraka', true).ak.planet).toBe('Rahu');
  expect(guidance(s, 'D9', 'Atmakaraka', false).ak.planet).toBe('Jupiter');
  expect(guidance(s, 'D9', 'Atmakaraka', false).facts[0].title).toContain('Sagittarius');
});
