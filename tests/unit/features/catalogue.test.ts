import { dataset } from '../../../src/features/research/dataset';
import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import {
  checkPerson,
  matchesPerson,
  parseCatalogue,
  type Person,
} from '../../../src/features/research/catalogue';
const sources = ['https://one.example/notice', 'https://two.example/record'];
const example: Person = {
  id: 'person-a',
  review: {
    date: '2024-01-02',
    scope: 'Deceased adult',
    kind: 'Civil record',
    clock: 'Civil',
    conflicts: [],
  },
  name: 'Fictional A',
  aliases: ['Étude'],
  fields: ['Study'],
  grade: 'AA',
  status: 'Reviewed',
  birth: {
    date: '2000-01-01',
    time: '12:00',
    city: 'Example',
    country: 'GB',
    lat: 51,
    lon: 0,
    zone: 'Europe/London',
    utc: '2000-01-01T12:00:00Z',
    precision: 'Recorded',
    evidence: 'Fictional record',
    sources,
  },
  death: {
    personId: 'person-a',
    date: '2022-04-01',
    time: '11:00',
    zone: 'Europe/London',
    place: null,
    sources,
    timeChecks: sources.map((source) => ({
      personId: 'person-a',
      date: '2022-04-01',
      time: '11:00',
      zone: 'Europe/London',
      source,
    })),
  },
  note: 'Fictional',
};
test('catalogue IDs, sources, instants and death checks are internally consistent', () => {
  const c = parseCatalogue(JSON.parse(readFileSync('public/research/public-charts.json', 'utf8')));
  expect(c.records.length).toBeGreaterThan(0);
  expect(() => parseCatalogue({ ...c, records: [example, example] })).toThrow();
});
test('two references must agree on person, date, time and zone', () => {
  expect(checkPerson(example)).toBe(true);
  for (const change of [
    { personId: 'person-b' },
    { time: '11:01' },
    { date: '2022-04-02' },
    { zone: 'UTC' },
    { source: sources[0] },
  ]) {
    const p = structuredClone(example);
    Object.assign(p.death.timeChecks?.[1] ?? {}, change);
    expect(checkPerson(p)).toBe(false);
  }
  const p = structuredClone(example);
  p.death.personId = 'person-b';
  expect(checkPerson(p)).toBe(false);
});
test('search ignores accents and the birth instant must reproduce the reported clock', () => {
  expect(matchesPerson(example, 'Etude 2000')).toBe(true);
  expect(matchesPerson(example, 'not present')).toBe(false);
  expect(checkPerson({ ...example, birth: { ...example.birth, utc: '2000-01-01T11:00:00Z' } })).toBe(false);
});

test('export selects distinct published IDs and omits unreviewed people and private fields', () => {
  const c = parseCatalogue(JSON.parse(readFileSync('public/research/public-charts.json', 'utf8')));
  const candidate: Person = { ...example, status: 'New', id: 'pending' };
  const library = { ...c, records: [example, candidate] };
  const data = dataset(
    library,
    [{ ...example, name: 'Private edit' }, example, candidate, { ...example, id: 'foreign' }],
    ['D1', 'D9', 'D10'],
  );
  expect(data.records).toHaveLength(1);
  expect(data.records[0].name).toBe(example.name);
  expect(data.records[0].placements).toHaveLength(39);
  expect(data.records[0].placements.filter((p) => p.body === 'Moon').map((p) => p.division)).toEqual([
    'D1',
    'D9',
    'D10',
  ]);
  expect(data.records[0].placements.filter((p) => p.body === 'Lagna').every((p) => p.house === 1)).toBe(true);
  expect(data.awaitingReview).toBe(1);
  expect(JSON.stringify(data)).not.toContain('Private edit');
});

test('a repeated publisher is insufficient for final review', () => {
  const confirmed: Person = {
    ...example,
    status: 'Verified',
    review: { ...example.review, independentCheck: 'Independent mock confirmation' },
  };
  expect(checkPerson(confirmed)).toBe(true);
  expect(
    checkPerson({
      ...confirmed,
      birth: { ...example.birth, sources: [sources[0], 'https://www.one.example/repost'] },
    }),
  ).toBe(false);
});

test('publication needs evidence, permission, an adult identity and an unused ID', () => {
  const c = parseCatalogue(JSON.parse(readFileSync('public/research/public-charts.json', 'utf8')));
  const proposal = { ...c, records: [example] };
  expect(() => parseCatalogue(proposal)).toThrow(/publication basis/);
  for (const url of sources)
    proposal.policies[new URL(url).hostname] = { publisher: 'Example', basis: 'Factual reference only' };
  const reviewed = parseCatalogue(proposal);
  expect(dataset(reviewed).records[0].placements).toHaveLength(26);
  const retired = { ...reviewed, retiredIds: [example.id] };
  expect(parseCatalogue({ ...retired, records: [] }).records).toHaveLength(0);
  expect(() => parseCatalogue(retired)).toThrow(/Retired/);
  const second = {
    ...example,
    id: 'another',
    name: 'Etude',
    aliases: [],
    death: { ...example.death, personId: 'another', time: null, timeChecks: [], zone: null },
  };
  expect(() => parseCatalogue({ ...proposal, records: [example, second] })).toThrow(/duplicate/);
  expect(
    parseCatalogue({
      ...proposal,
      records: [example, { ...second, birth: { ...second.birth, city: 'Elsewhere' } }],
    }).records.length,
  ).toBe(2);
  expect(
    checkPerson({
      ...example,
      death: { ...example.death, date: '2016', time: null, timeChecks: [], zone: null },
    }),
  ).toBe(false);
  expect(checkPerson({ ...example, status: 'Verified' })).toBe(false);
});
test('keep competing clock reports separate and unresolved', () => {
  const conflicting: Person = {
    ...example,
    note: 'Evidence disagrees',
    review: {
      ...example.review,
      alternativeTimes: [{ source: sources[1], time: '12:30' }],
      clock: 'Unresolved',
      conflicts: ['Birth clock'],
    },
  };
  expect(checkPerson(conflicting)).toBe(false);
  expect(checkPerson({ ...conflicting, status: 'New' })).toBe(true);
  expect(
    checkPerson({
      ...example,
      note: 'Day uncertain',
      review: { ...example.review, conflicts: ['Death day'] },
    }),
  ).toBe(false);
});
