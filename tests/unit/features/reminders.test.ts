import { expect, test } from 'vitest';
import { remindersFile } from '../../../src/downloads/reminders';

const at = Date.parse('2024-11-03T01:30:00-08:00');
const event = { at, uid: 'test-1', title: 'Saturn return' };
test('keeps exact UTC instants through a clock change and alarms relative to each start', () => {
  const file = remindersFile(
    [event, { uid: 'test-2', at: at - 3600000, end: at, title: 'Moon Hora' }],
    '1 day',
    at,
  );
  expect(file).toContain('DTSTAMP:20241103T093000Z\r\nDTSTART:20241103T093000Z\r\nTRANSP:TRANSPARENT');
  expect(file).toContain('DTSTART:20241103T083000Z\r\nDTEND:20241103T093000Z');
  expect(file.match(/TRIGGER:-PT1440M/g)).toHaveLength(2);
  expect(file).toContain('ACTION:DISPLAY\r\nDESCRIPTION:Moon Hora');
  expect(file).toContain('UID:test-1');
  expect(file).toContain('UID:test-2');
  expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
});
test('escapes custom text and folds by UTF-8 byte count without splitting characters', () => {
  const title = '☀️ सूर्य'.repeat(18) + '\\a,b;c\r\nBEGIN:VALARM';
  const file = remindersFile([{ ...event, title }], 'None');
  for (const line of file.split('\r\n'))
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(file.replace(/\r\n /g, '')).toContain(
    'SUMMARY:' + '☀️ सूर्य'.repeat(18) + '\\\\a\\,b\\;c\\nBEGIN:VALARM',
  );
  expect(file).not.toContain('\r\nBEGIN:VALARM');
  expect(file).not.toContain('TRIGGER:');
});
