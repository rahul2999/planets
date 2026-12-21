import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { combinations } from '../../../src/astrology/analysis';
import { sky } from '../../../src/astrology/sky';
import { yogaCharts, yogaSky } from '../../../src/astrology/yogas/division';
import { yogaNumber } from '../../../src/astrology/yogas/indexed';
import { referenceFor } from '../../../src/features/reading/ruleSearch';

const seed = sky(Date.UTC(2000, 0, 1, 12), {
  name: 'Example',
  lat: 28.61394,
  lon: 77.20902,
  zone: 'Asia/Kolkata',
});
const entries = readFileSync('docs/yoga-index.md', 'utf8')
  .split('\n')
  .filter((row) => row.startsWith('| Y'))
  .map((row) => {
    const [, id, name, source, angles] = row.split('|').map((v) => v.trim());
    const [asc, ...longitudes] = angles.split(' ').map(Number);
    longitudes.push((longitudes[7] + 180) % 360);
    return { id, name, source, data: { ...seed, asc, longitudes } };
  });
test('all indexed definitions have a source, a positive example and a counterexample', () => {
  expect(entries).toHaveLength(184);
  expect(yogaNumber.size).toBe(184);
  const untested = new Set(yogaNumber.keys());
  for (const [i, { id, name, source, data }] of entries.entries()) {
    expect(id).toBe('Y' + (i + 1));
    expect(yogaNumber.get(name)).toBe(id);
    expect(referenceFor(name)).toBe(source);
    expect(data.longitudes).toHaveLength(9);
    const rows = combinations(data);
    const hit = rows.find((r) => r[0] === name);
    expect(hit?.[1], name).toBe(true);
    expect(hit?.[3]?.length, name).toBeGreaterThan(0);
    for (const [rule, yes] of rows) if (!yes) untested.delete(rule);
  }
  expect([...untested]).toEqual([]);
});
test('all divisions evaluate the full index exactly once', () => {
  for (const id of yogaCharts) {
    const names = combinations(yogaSky(seed, id), seed)
      .map(([n]) => n)
      .filter((n) => yogaNumber.has(n));
    expect(names.sort(), id).toEqual([...yogaNumber.keys()].sort());
  }
});
function matches(id: string, change: Record<number, number> = {}) {
  const entry = entries.find((r) => r.id === id);
  if (!entry) throw new Error('Missing index entry ' + id);
  const { name, data } = entry;
  const longitudes = Object.assign([...data.longitudes], change);
  return combinations({ ...data, longitudes }).find((r) => r[0] === name)?.[1];
}
test('Kurma takes friendly signs for the malefics and retains the D9 alternative for benefics', () => {
  const id = 'Y39';
  expect(matches(id)).toBe(true);
  // Swapping Saturn and Mars retains all three houses, but Saturn now occupies Leo.
  expect(matches(id, { 2: 60, 6: 120 })).toBe(false);
  // Jupiter in Scorpio is friendly. Venus in Sagittarius needs a supportive D9.
  expect(matches(id, { 5: 251 })).toBe(false);
});
test('resource rules distinguish aspects, exchanges, support and exclusions', () => {
  // Aries ascendant, second-house Moon moves out of its exaltation sign.
  expect(matches('Y173', { 1: 60 })).toBe(false);
  // Remove the first and twelfth lord exchange.
  expect(matches('Y174', { 4: 180 })).toBe(false);
  // Remove Ketu from Lagna without moving it onto the Moon.
  expect(matches('Y176', { 7: 160, 8: 340 })).toBe(false);
  // Both trinal lords stay in place, but Mercury no longer aspects H12.
  expect(matches('Y178', { 3: 240 })).toBe(false);
  // Lost malefic in a trine.
  expect(matches('Y183', { 0: 30 })).toBe(false);
  // Jupiter joins Mercury in Gemini. Move the ninth lord out of the conjunction.
  expect(matches('Y184', { 4: 4 })).toBe(false);
});
