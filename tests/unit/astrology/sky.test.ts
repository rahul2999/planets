import { expect, test } from 'vitest';
import { sky, difference, defaults } from '../../../src/astrology/sky';

const reference: [string, number, number, number[], number][] = [
  [
    '2000-01-01T12:00Z',
    28.61,
    77.21,
    [256.515697, 199.470553, 304.110091, 248.036053, 1.399808, 217.712576, 16.542416, 101.187424, 281.187424],
    76.337021,
  ],
  [
    '1985-06-21T13:15Z',
    -33.87,
    151.21,
    [66.449198, 102.765245, 74.389256, 82.155834, 292.874854, 20.953149, 208.728044, 22.413309, 202.413309],
    327.606207,
  ],
  [
    '2024-04-08T18:00Z',
    40.71,
    -74.01,
    [355.191569, 354.988035, 318.845532, 0.612454, 24.847958, 340.232576, 320.259082, 351.45309, 171.45309],
    111.287732,
  ],
];
test.each(reference)('sidereal longitudes and rising point at %s', (time, lat, lon, expected, asc) => {
  const site = { lat, lon, name: 'Test', zone: 'UTC' };
  const chart = sky(Date.parse(time), site);
  for (const [i, angle] of chart.longitudes.entries()) {
    expect(Math.abs(difference(angle, expected[i])) * 60).toBeLessThan(1);
  }
  expect(Math.abs(difference(chart.asc, asc)) * 60).toBeLessThan(1);
  const trueNode = sky(Date.parse(time), site, { ...defaults, trueNode: true });
  expect(Math.abs(difference(trueNode.longitudes[7], trueNode.longitudes[8]))).toBeCloseTo(180);
});
