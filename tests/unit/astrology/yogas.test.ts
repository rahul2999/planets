import { expect, test } from 'vitest';
import { sky, lords } from '../../../src/astrology/sky';
import { combinations } from '../../../src/astrology/analysis';
import { context } from '../../../src/astrology/yogas/context';
import { nabhasa } from '../../../src/astrology/yogas/nabhasa';
import { exchanges, conjunctions, houseYogas } from '../../../src/astrology/yogas/families';
import { catalogue, definitionByName } from '../../../src/astrology/yogas/catalogue';
import { yogaCharts, yogaSky } from '../../../src/astrology/yogas/division';
import { chartFor } from '../../../src/astrology/varga';
import { named } from '../../../src/astrology/yogas/named';
const natal = sky(0, { name: 'Fixture', lat: 0, lon: 0, zone: 'UTC' });
function chart(houses: number[], asc = 0) {
  const data = {
    ...natal,
    asc: asc * 30,
    longitudes: [...houses.map((n) => ((asc + n - 1) % 12) * 30 + 1), 178, 358],
  };
  return context(data, data, Array(7).fill(false));
}
const hit = (name: string, houses: number[]) => definitionByName.get(name)?.check(chart(houses));
test('distinct named rules, evidence and interpretable references', () => {
  const rows = combinations(natal);
  expect(new Set(rows.map((r) => r[0])).size).toBe(rows.length);
  expect(catalogue.length).toBe(definitionByName.size);
  expect(nabhasa).toHaveLength(32);
  expect(houseYogas).toHaveLength(24);
  expect(named).toHaveLength(40);
  expect(rows.length).toBeGreaterThan(184);
  for (const item of catalogue) {
    expect(item.source).toBeTruthy();
    expect(item.rule.length).toBeGreaterThan(12);
  }
});
test('the 66 exchange definitions only match distinct lords in the two houses, across all ascendants', () => {
  for (const [family, count] of [
    ['Dainya', 30],
    ['Khala', 8],
    ['Maha', 28],
  ] as const)
    expect(exchanges.filter((x) => x.name.startsWith(family))).toHaveLength(count);
  for (const rule of exchanges) {
    const [a, b] = [...rule.name.matchAll(/H(\d+)/g)].map((m) => Number(m[1]));
    let tested = 0;
    for (let asc = 0; asc < 12; asc++) {
      const [i, j] = [a, b].map((n) => lords[(asc + n - 1) % 12]);
      const h = Array(7).fill(1);
      h[i] = b;
      h[j] = a;
      if (i !== j) {
        expect(rule.check(chart(h, asc))).toEqual([i, j]);
        tested++;
      }
      h[j] = b;
      expect(rule.check(chart(h, asc))).toBe(false);
    }
    expect(tested).toBeGreaterThan(0);
  }
});
test('each exact two to six planet cluster is unique and nodes do not count', () => {
  const seen = new Set<string>();
  for (let mask = 1; mask < 128; mask++) {
    const h = Array.from({ length: 7 }, (_, i) => (mask & (1 << i) ? 11 : i + 1));
    const ids = h.flatMap((n, i) => (n === 11 ? [i] : []));
    const results = conjunctions.flatMap((rule) => (rule.check(chart(h)) ? [rule] : []));
    if (ids.length < 2 || ids.length > 6 || mask === 9 || mask === 6) {
      expect(results).toHaveLength(0);
      continue;
    }
    expect(results).toHaveLength(1);
    expect(results[0].check(chart(h))).toEqual(ids);
    seen.add(results[0].name);
  }
  expect(seen.size).toBe(117);
});
test('Nabhasa shapes wrap around H12, distinguish modality from house and suppress secondary number rules', () => {
  expect(hit('Danda', [10, 11, 12, 1, 1, 11, 10])).toBeTruthy();
  expect(hit('Danda', [10, 11, 12, 10, 11, 11, 10])).toBe(false);
  expect(hit('Chapa', [10, 11, 12, 1, 2, 3, 4])).toBeTruthy();
  expect(hit('Ardha Chandra', [11, 12, 1, 2, 3, 4, 5])).toBeTruthy();
  expect(hit('Veena', [11, 12, 1, 2, 3, 4, 5])).toBe(false);
  expect(hit('Veena', [1, 3, 4, 6, 7, 10, 11])).toBeTruthy();
  expect(hit('Vajra', [4, 7, 10, 1, 7, 1, 4])).toBeTruthy();
  expect(hit('Yava', [4, 7, 10, 1, 7, 1, 4])).toBe(false);
  expect(hit('Rajju', [1, 4, 7, 10, 1, 7, 4])).toBeTruthy();
  expect(definitionByName.get('Musala')?.check(chart([1, 4, 7, 10, 1, 7, 4], 1))).toBeTruthy();
});
test('solar and lunar rules use the correct neighbouring signs and exclude lights and nodes', () => {
  const h = [12, 1, 2, 12, 11, 8, 8];
  expect(hit('Durudhara', h)).toEqual([1, 2, 3]);
  expect(hit('Voshi', h)).toEqual([0, 4]);
  expect(hit('Veshi', h)).toBe(false);
  expect(hit('Durudhara', [12, 1, 2, 11, 11, 8, 8])).toBe(false);
});
test('selected house conventions and non-conjunct special aspects', () => {
  const h = [8, 3, 1, 1, 5, 2, 6];
  expect(hit('Harsha', h)).toBeTruthy();
  expect(hit('Kalanidhi', [3, 2, 7, 11, 5, 11, 6])).toBeTruthy();
  const sample = chart([3, 2, 1, 1, 5, 8, 12]);
  const rule = definitionByName.get('Chamara · H1');
  expect(rule?.check(sample)).toBeTruthy();
  sample.burned[2] = true;
  expect(rule?.check(sample)).toBe(false);
  expect(hit('Dhana · Mars in Lagna', [8, 8, 1, 7, 7, 7, 7])).toBeTruthy();
});
test('concentration in one sign and an angular or dignified supporting group', () => {
  expect(hit('Gola', [2, 2, 2, 2, 2, 2, 2])).toHaveLength(7);
  expect(hit('Gola', [2, 2, 2, 2, 2, 2, 1])).toBe(false);
  expect(hit('Mridanga', [1, 2, 1, 4, 5, 7, 10])).toHaveLength(7);
  expect(hit('Mridanga', [1, 3, 1, 4, 5, 7, 10])).toBe(false);
  expect(hit('Mridanga', [1, 2, 4, 4, 5, 7, 10])).toBe(false);
});
test('Yoga charts follow each division and keep the natal nodal axis check in D1', () => {
  expect(yogaSky(natal, 'D1')).toBe(natal);
  expect(yogaCharts).toContain('D144');
  for (const id of yogaCharts) {
    const data = yogaSky(natal, id);
    const target = chartFor(natal, id);
    expect(chartFor(data, 'D1').ascendant).toEqual(target.ascendant);
    expect(chartFor(data, 'D1').bodies.map((b) => b.index)).toEqual(target.bodies.map((b) => b.index));
    const rows = combinations(data, natal);
    expect(rows.some(([name]) => name === 'Kala Sarpa')).toBe(id === 'D1');
    for (const [, hit, , members] of rows)
      if (hit && members) {
        expect(members.length).toBeGreaterThan(0);
        for (const i of members) expect(target.bodies[i]).toBeDefined();
      }
  }
});
