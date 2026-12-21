import { expect, test } from 'vitest';
import { sky, lords } from '../../../src/astrology/sky';
import { combinations } from '../../../src/astrology/analysis';
import { context } from '../../../src/astrology/yogas/context';
import { nabhasa } from '../../../src/astrology/yogas/nabhasa';
import { exchanges, conjunctions, houseYogas } from '../../../src/astrology/yogas/families';
import { studyRules } from '../../../src/astrology/yogas/study';
import { catalogue, definitionByName } from '../../../src/astrology/yogas/catalogue';
import { yogaCharts, yogaSky } from '../../../src/astrology/yogas/division';
import { chartFor } from '../../../src/astrology/varga';
import { phala } from '../../../src/astrology/yogas/phaladipika';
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

// Synthetic placements isolate each rule. Houses are listed in Sun-to-Saturn order.
// The last two numbers move one participant to a house that breaks the condition.
const cases: [string, number, number[], number, number][] = [
  ['Sushubha', 0, [1, 4, 1, 2, 5, 6, 1], 0, 8],
  ['Mahabhagya', 1, [1, 1, 2, 3, 4, 5, 6], 0, 2],
  ['Pushkala', 0, [1, 4, 4, 2, 3, 4, 7], 2, 5],
  ['Vasumati · Lagna', 0, [1, 2, 3, 3, 6, 11, 7], 3, 1],
  ['Shubha Mala', 0, [1, 2, 3, 5, 6, 7, 8], 4, 5],
  ['Ashubha Mala', 0, [1, 2, 3, 6, 8, 12, 9], 3, 5],
  ['Lakshmi · Phaladipika', 0, [1, 2, 3, 4, 9, 7, 8], 4, 5],
  ['Gauri', 0, [1, 4, 2, 3, 12, 6, 7], 4, 11],
  ['Srikantha', 0, [1, 4, 1, 5, 6, 7, 8], 2, 2],
  ['Srinatha · Phaladipika', 0, [1, 2, 3, 5, 9, 7, 8], 3, 2],
  ['Virinchi', 0, [5, 2, 3, 4, 9, 6, 7], 6, 2],
  ['Kahala · Phaladipika', 0, [2, 1, 1, 2, 4, 6, 8], 2, 2],
  ['Parvata · Phaladipika', 0, [2, 3, 1, 2, 9, 6, 8], 2, 2],
  ['Adhi · Lagna', 0, [1, 2, 3, 6, 7, 8, 9], 3, 4],
  ['Raja · angular strength', 0, [1, 4, 1, 2, 3, 4, 5], 0, 2],
  ['Raja · Vargottama ninth lord', 0, [1, 4, 1, 2, 1, 6, 7], 4, 2],
  ['Raja · Venus in H2', 9, [1, 4, 5, 6, 7, 2, 2], 5, 1],
  ['Raja · Mars rising', 0, [7, 2, 1, 5, 8, 6, 7], 0, 3],
  ['Raja · Venus and Jupiter', 0, [1, 4, 3, 2, 1, 5, 7], 5, 4],
  ['Raja · Mercury and Jupiter', 0, [1, 4, 3, 9, 1, 5, 7], 3, 2],
  ['Raja · Moon sign ruler', 0, [1, 1, 1, 2, 3, 4, 5], 2, 2],
  ['Raja · friendly aspect', 0, [1, 7, 3, 2, 2, 5, 6], 1, 6],
  ['Raja · three growth houses', 0, [6, 4, 9, 1, 5, 6, 2], 0, 5],
  ['Akhanda Samrajya', 1, [1, 4, 2, 4, 5, 8, 9], 3, 3],
];
test('all Phaladipika additions have an isolated positive and negative example', () => {
  expect(cases.map((row) => row[0]).sort()).toEqual(phala.map((r) => r.name).sort());
  for (const [name, asc, h, planet, failedHouse] of cases) {
    const check = definitionByName.get(name)?.check;
    expect(check?.(chart(h, asc)), name).toBeTruthy();
    const other = h.slice();
    other[planet] = failedHouse;
    expect(check?.(chart(other, asc)), name).toBe(false);
  }
});
test('Neecha Bhanga also considers the exaltation lord and avoids double counting', () => {
  // Sun in Libra. Venus is not angular from Lagna or Moon. Mars rules Aries.
  const match = (mars: number) =>
    combinations(chart([7, 1, mars, 2, 5, 2, 8]).data).find(([name]) => name === 'Neecha Bhanga');
  expect(match(1)?.[3]).toEqual([0, 2]);
  expect(match(3)?.[1]).toBe(false);
});

test('classical trines, opposite signs, house chains and exceptions', () => {
  expect(hit('Guru Mangala', [1, 3, 5, 7, 11, 3, 8])).toEqual([4, 2]);
  expect(hit('Guru Mangala', [1, 3, 5, 7, 10, 3, 8])).toBe(false);
  expect(hit('Trilochana', [1, 5, 9, 3, 4, 7, 8])).toEqual([0, 1, 2]);
  expect(hit('Trilochana', [1, 1, 9, 3, 4, 7, 8])).toBe(false);
  expect(hit('Shiva', [9, 3, 1, 7, 10, 2, 5])).toEqual([0, 4, 6]);
  expect(hit('Shiva', [9, 3, 1, 7, 10, 2, 6])).toBe(false);
  expect(hit('Resources · Pressure on speech', [1, 3, 2, 8, 4, 7, 2])).toBe(false);
  expect(hit('Resources · Pressure on speech', [1, 3, 2, 9, 4, 7, 2])).toEqual([2, 6]);
});
test('all added checks have evidence, source, two readings and reachable non-matches', () => {
  const positive = new Set(studyRules),
    negative = new Set(studyRules);
  let seed = 1;
  const angle = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed * 360) / 2147483647;
  };
  for (let index = 0; index < 75000 && (positive.size || negative.size); index++) {
    const s = { ...natal, asc: angle(), longitudes: Array.from({ length: 9 }, angle) };
    const c = context(s, s, Array(9).fill(false));
    for (const r of positive) {
      const ids = r.check(c);
      if (!ids) continue;
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.every((i) => Number.isInteger(i) && i >= 0 && i < 9)).toBe(true);
      expect([r.source, r.benefit, r.challenge].every(Boolean)).toBe(true);
      positive.delete(r);
    }
    for (const r of negative) if (!r.check(c)) negative.delete(r);
  }
  expect([...positive, ...negative].map((r) => r.name)).toEqual([]);
});
