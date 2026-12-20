import { test, expect } from 'vitest';
import { eventWindow, eventPair, type Query } from '../../../src/astrology/events';
import { compress, compressionSystems } from '../../../src/astrology/compression';
import { sky, day, difference, longitudeAt } from '../../../src/astrology/sky';
const data = sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', lat: 28.61, lon: 77.2, zone: 'Asia/Kolkata' });
const q: Query = {
  data,
  kind: 'Solar return',
  body: 1,
  other: 0,
  at: data.at + 100 * day,
  angle: 33,
  division: 'D9',
  mean: false,
  parts: 1,
  years: 12,
};
test('solar returns and precise target longitudes bracket a date', () => {
  for (const parts of [1, 12, 144, 1728, 20736, 248832]) {
    const [a, b] = eventPair({ ...q, parts });
    if (!a || !b) throw Error(String(parts));
    expect(a).toBeLessThan(q.at);
    expect(b).toBeGreaterThan(q.at);
    expect(((b - a) * parts) / day).toBeGreaterThan(340);
    expect(((b - a) * parts) / day).toBeLessThan(390);
  }
  for (const t of eventPair({ ...q, kind: 'Target longitude' })) {
    expect(Math.abs(difference(longitudeAt(t ?? 0, 1, data.settings), 33))).toBeLessThan(0.0001);
  }
});
test('previous and next eclipses and returns choose separate times', () => {
  for (const kind of [
    'Lunar eclipse',
    'Global solar eclipse',
    'Local solar eclipse',
    'New Moon',
    'Full Moon',
    'Tithi Pravesha',
    'Nakshatra Pravesha',
    'Yoga Pravesha',
    'Division change',
    'Financial year',
  ] as const) {
    const [a, b] = eventPair({ ...q, kind });
    expect(a, kind).toBeLessThan(q.at);
    expect(b, kind).toBeGreaterThan(q.at);
  }
});
test('a D30 solar progression advances one degree', () => {
  const [, t] = eventPair({ ...q, kind: 'Solar progression', division: 'D30' });
  expect(difference(longitudeAt(t ?? 0, 0, data.settings), data.longitudes[0])).toBeCloseTo(1, 5);
});

test('the next lunar day uses its own duration and the last boundary has no invented successor', () => {
  const [a, b, c] = eventWindow({ ...q, kind: 'Lunar day' });
  if (!a || !b || !c) throw Error();
  expect(c).toBeGreaterThan(b);
  expect(c - b).not.toBe(b - a);
  expect(eventWindow({ ...q, kind: 'Financial year', at: Date.UTC(2100, 0, 1) })).toHaveLength(2);
  expect(eventWindow({ ...q, kind: 'Solar progression' })).toHaveLength(2);
});

test('event windows supply actual consecutive limits to all compressed schedules', () => {
  const cases: Query['kind'][] = [
    'Conjunction',
    'Opposition',
    'Division change',
    'Star change',
    'Aries ingress',
    'Capricorn ingress',
    'Solar month',
    'Annual Full Moon',
    'Full Moon',
    'Lunar new year',
    'New Moon',
    'Lunar day',
    'Financial year',
  ];
  for (const kind of cases) {
    const [a, b, c] = eventWindow({ ...q, kind });
    if (!a || !b || !c) throw new Error(kind);
    expect(a).toBeLessThan(q.at);
    expect(b).toBeGreaterThan(q.at);
    expect(c).toBeGreaterThan(b);
    const e = sky(b, data.site, data.settings);
    for (const system of compressionSystems) {
      const { major } = compress(e, system, e.longitudes[1], b, c - b);
      expect(major[0].from).toBe(b);
      expect(major.at(-1)?.to).toBe(c);
    }
  }
});
