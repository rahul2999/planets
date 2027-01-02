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
