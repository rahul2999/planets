import { expect, test } from 'vitest';
import { blank, eventInstant, eventTimes, type LifeEvent } from '../../../src/features/birth/birth';
import { backup, exportFile, parseFile } from '../../../src/features/library/library';
import { photoFixture } from '../../e2e/photoFixture';
import { photoTime } from '../../../src/features/timing/photoTime';
const base = { ...blank, date: '2000-01-01', time: '12:00', place: 'Test' };
const entry: LifeEvent = {
  date: '2024-11-03',
  time: '01:30:00',
  fold: 'second',
  note: 'Example',
  zone: 'America/New_York',
  site: { name: 'Test place', zone: 'America/New_York', lat: 40, lon: -74 },
};
test('portable notes retain the second repeated hour and strip unknown fields and private data', () => {
  const birth = { ...base, events: [{ ...entry, image: 'discard' }] };
  const e = parseFile(exportFile(birth)).events?.[0];
  expect(e).toEqual(entry);
  expect(eventInstant(entry, 'UTC')).toBe(Date.UTC(2024, 10, 3, 6, 30));
  expect(backup([birth], false)).not.toContain('Test place');
  expect(eventInstant({ date: '2024-11-03', note: 'Legacy' }, 'Asia/Kolkata')).toBe(
    Date.UTC(2024, 10, 3, 6, 30),
  );
});
test('invalid imported zones, skipped times, ambiguous times and invalid coordinates are rejected', () => {
  const skipped = { ...entry, date: '2024-03-10', time: '02:30' };
  expect(eventTimes(skipped, 'UTC')).toEqual([]);
  for (const patch of [
    skipped,
    { zone: 'Test/Invalid' },
    { fold: undefined },
    { time: '29:01' },
    { site: { name: 'Test', zone: 'UTC', lon: 0, lat: 99 } },
  ]) {
    expect(() => parseFile(exportFile({ ...base, events: [{ ...entry, ...patch }] }))).toThrow();
  }
});
test('read original JPEG times in both byte orders and reject truncated or invalid offsets', () => {
  for (const little of [true, false]) {
    const bytes = photoFixture(little);
    expect(photoTime(bytes.buffer)).toEqual({ date: '2024-11-03', time: '01:30:00', offset: '-05:00' });
    for (let i = 0; i < bytes.length; i++) expect(photoTime(bytes.slice(0, i).buffer)).toBeUndefined();
    bytes.fill(255, 48, 52);
    expect(photoTime(bytes.buffer)).toBeUndefined();
  }
});
