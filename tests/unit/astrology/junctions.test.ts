import { test, expect } from 'vitest';
import { junctions, current, dasha, children } from '../../../src/astrology/timing';
import { mudda } from '../../../src/astrology/annual';
import { compress } from '../../../src/astrology/compression';
import { sky, day, planets } from '../../../src/astrology/sky';
import { eventWindow } from '../../../src/astrology/events';
const birth = sky(Date.UTC(2000, 0, 1, 12), { name: 'Test', lat: 12, lon: 78, zone: 'UTC' });
test('junctions combine both clocks at the major change and skip prenatal dates', () => {
  const list = dasha(birth.at, 12.9, 365.2422);
  const changes = junctions(list, birth.at);
  expect(changes[0].at).toBeGreaterThan(birth.at);
  expect(changes.filter((x) => x.major)).toHaveLength(list.length - 1);
  const read = (at: number) => {
    const major = current(at, list);
    if (!major) throw Error('No period');
    return { major: major.lord, sub: current(at, children(major))?.lord };
  };
  for (const { before, after, at, major } of changes) {
    expect(before).toMatchObject(read(at - 1000));
    expect(after).toMatchObject(read(at));
    if (major) expect(after.sub).toBe(after.major);
  }
  const moon = list.find((p) => p.lord === 1);
  if (!moon) throw Error();
  const j = children(moon).find((p) => p.lord === 4);
  if (!j) throw Error();
  expect((j.end - j.start) / day / 365.2422).toBeCloseTo(16 / 12);
});
test('Charak chapter V, 40 completed returns and Purva Phalguni with 572 arcminutes left', () => {
  const data = {
    ...birth,
    longitudes: [birth.longitudes[0], (10 * 800 + 228) / 60, ...birth.longitudes.slice(2)],
  };
  const [, at, end] = eventWindow({
    data,
    at: Date.UTC(2039, 11, 15),
    kind: 'Solar return',
    parts: 1,
    body: 0,
    other: 1,
    angle: 0,
    division: 'D1',
    mean: false,
    years: 1,
  });
  if (!at || !end) throw Error();
  const m = mudda(data, at);
  expect(m).toMatchObject({ completed: 40, lord: 7, full: 54 });
  expect(m.balance).toBeCloseTo(38.61, 8);
  const event = sky(at, data.site, data.settings);
  for (const duration of [360 * day, end - at]) {
    const rows = compress(event, 'Vimshottari', m.seed, at, duration).major;
    expect(rows[0].name).toBe('Rahu');
    expect(((rows[0].to - at) * 360) / duration).toBeCloseTo(38.61);
    expect(((endOf(rows) - rows[rows.length - 1].from) * 360) / duration).toBeCloseTo(15.39);
    expect(endOf(rows)).toBe(at + duration);
  }
  function endOf(rows: { to: number }[]) {
    return rows[rows.length - 1].to;
  }
});
test('annual lord and fraction match compressed Vimshottari across star boundaries', () => {
  for (let n = 0; n < 27; n++)
    for (const completed of [0, 1, 9, 26, 40, 87]) {
      const data = { ...birth, longitudes: [0, (n * 360) / 27] };
      const m = mudda(data, birth.at + completed * 365.25 * day);
      const row = compress(birth, 'Vimshottari', m.seed, 0, 360 * day).major[0];
      expect(m.lord).toBe([8, 5, 0, 1, 2, 7, 4, 6, 3][(n + completed) % 9]);
      expect(row.name).toBe(planets[m.lord]);
      expect(row.to / day).toBeCloseTo(m.full);
    }
});
