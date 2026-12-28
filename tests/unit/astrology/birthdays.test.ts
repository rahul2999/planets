import { test, expect } from 'vitest';
import { birthdays, type BirthdayInput } from '../../../src/astrology/birthdays';
const record: BirthdayInput = {
  date: '2000-01-01',
  time: '17:30',
  end: '',
  precision: 'Exact',
  site: { name: 'Test', lat: 28.61, lon: 77.21, zone: 'Asia/Kolkata' },
};
test('retain both stellar returns and the phase return in one Sagittarius transit', () => {
  const { rows, skipped } = birthdays(
    [record, { ...record, precision: 'Unknown' }, { ...record, site: undefined }],
    Date.UTC(2025, 10, 1),
  );
  expect(skipped).toEqual([1, 2]);
  expect(rows.map((r) => r.kind)).toEqual(['Nakshatra Pravesha', 'Nakshatra Pravesha', 'Tithi Pravesha']);
  // Independent Lahiri Moshier crossings for 1 January 2000, 12:00 UTC.
  const times = [
    Date.UTC(2025, 11, 16, 7, 35, 22),
    Date.UTC(2026, 0, 12, 14, 31, 16),
    Date.UTC(2026, 0, 13, 16, 21, 37),
  ];
  for (const [i, r] of rows.entries()) expect(Math.abs(r.at - times[i])).toBeLessThan(5 * 60000);
});
test('birth itself is excluded and unsupported dates are reported', () => {
  const { rows } = birthdays([record], Date.UTC(1999, 0));
  expect(rows.length).toBeGreaterThan(1);
  expect(rows.every((r) => r.at > Date.UTC(2000, 9))).toBe(true);
  expect(birthdays([record], Date.UTC(2101, 0)).missing).toBe(2);
});
