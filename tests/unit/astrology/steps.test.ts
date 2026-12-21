import { expect, test } from 'vitest';
import { stepClock, localClock } from '../../../src/locations/step';
const d = { date: '2024-01-31', time: '23:58:20' };
test('months remember the original day after February, including leap years', () => {
  const feb = stepClock(d, 'month', 1);
  expect(feb?.date).toBe('2024-02-29');
  expect(stepClock(feb ?? d, 'month', 1)?.date).toBe('2024-03-31');
  expect(stepClock(feb ?? d, 'year', 1)?.date).toBe('2025-02-28');
  expect(stepClock(d, '10 minutes', 1)).toMatchObject({ date: '2024-02-01', time: '00:08:20' });
  expect(stepClock({ ...d, date: '1900-01-01' }, 'day', -1)).toBeUndefined();
});
test('step by local calendar date across daylight saving changes', () => {
  const first = localClock(Date.UTC(2024, 2, 9, 17), 'America/New_York');
  expect(stepClock(first, 'day', 1)).toMatchObject({ date: '2024-03-10', time: '12:00:00' });
});
