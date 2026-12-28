import { test, expect, assert } from 'vitest';
import { conditionVisits } from '../../../src/astrology/conditionVisits';
import { signs } from '../../../src/astrology/chart';
import { defaults, longitudeAt, difference } from '../../../src/astrology/sky';
import { combustionLimit, signOf } from '../../../src/astrology/placements';
import { divide } from '../../../src/astrology/varga';

const april = { start: Date.UTC(2024, 3, 1), days: 31, settings: defaults };

// Moshier with Lahiri, in UTC. The degree is an instant inside the sign visit.
test('Aries exaltation, its peak and Vargottama have separate boundaries', () => {
  const rows = conditionVisits({ ...april, planet: 'Sun' });
  const entry = rows.find((r) => r.kind === 'Exaltation' && r.until);
  const peak = rows.find((r) => r.kind === 'Exaltation' && !r.until);
  const repeat = rows.find((r) => r.kind === 'Vargottama' && r.at === entry?.at);
  assert(entry?.until && peak && repeat?.until);
  expect(rows.find((r) => r.label === 'Vargottama · Pisces')?.until).toBe(repeat.at);
  expect(entry.continues).toBe(true);
  expect(peak.label).toContain('Aries 10°');
  for (const [value, reference] of [
    [entry.at, Date.UTC(2024, 3, 13, 15, 34, 23)],
    [peak.at, Date.UTC(2024, 3, 23, 21, 14, 30)],
    [repeat.until, Date.UTC(2024, 3, 17, 1, 17, 28)],
  ])
    expect(Math.abs(value - reference) / 60000).toBeLessThan(5);
  expect(rows.some((r) => r.kind === 'Combustion')).toBe(false);
});

test('Moon and retrograde Mercury enter and leave the combustion range', () => {
  expect([
    combustionLimit(3, false),
    combustionLimit(3, true),
    combustionLimit(5, false),
    combustionLimit(5, true),
  ]).toEqual([14, 12, 10, 8]);
  for (const [i, planet, a, b] of [
    [1, 'Moon', Date.UTC(2024, 3, 7, 21, 51, 43), Date.UTC(2024, 3, 9, 15, 1, 29)],
    [3, 'Mercury', Date.UTC(2024, 3, 4, 5, 4, 42), Date.UTC(2024, 3, 19, 4, 51, 52)],
  ] as const) {
    const hit = conditionVisits({ ...april, planet }).find((r) => r.kind === 'Combustion');
    assert(hit?.until);
    expect(Math.abs(hit.at - a) / 60000).toBeLessThan(5);
    expect(Math.abs(hit.until - b) / 60000).toBeLessThan(5);
    for (const t of [hit.at, hit.until])
      expect(Math.abs(difference(longitudeAt(t, i, defaults), longitudeAt(t, 0, defaults)))).toBeCloseTo(
        12,
        4,
      );
  }
});

test('Vargottama matches chart positions and node results omit classical dignities', () => {
  const matches = (t: number, label: string) => {
    const x = longitudeAt(t, 1, defaults);
    return label.endsWith(signs[signOf(x)]) && signOf(x) === signOf(divide(x, 'D9'));
  };
  const periods = conditionVisits({ ...april, planet: 'Moon' }).filter((e) => e.kind === 'Vargottama');
  expect(periods.length).toBeGreaterThanOrEqual(12);
  for (const p of periods) {
    assert(p.until);
    expect(matches(p.at, p.label)).toBe(true);
    if (!p.continues) expect(matches(p.until, p.label)).toBe(false);
  }
  const node = conditionVisits({ ...april, start: Date.UTC(2023, 8, 1), days: 90, planet: 'Rahu' });
  expect(node.length).toBeGreaterThan(0);
  expect(node.every((r) => r.kind === 'Vargottama')).toBe(true);
});
