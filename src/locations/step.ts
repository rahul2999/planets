import { shiftDate } from '../astrology/calendar';
export const units = ['year', 'month', 'day', 'week', 'hour', '10 minutes'] as const;
export type StepUnit = (typeof units)[number];
export type LocalClock = { date: string; time: string; preferred?: number; second?: boolean };
export function stepClock(value: LocalClock, unit: StepUnit, delta: number): LocalClock | undefined {
  let { date, time, preferred } = value;
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date))) return;
  if (unit === 'hour' || unit === '10 minutes') {
    const t = Date.parse(date + 'T' + time + 'Z');
    if (!Number.isFinite(t)) return;
    const iso = new Date(t + delta * (unit === 'hour' ? 60 : 10) * 60000).toISOString();
    date = iso.slice(0, 10);
    time = iso.slice(11, 19);
    preferred = undefined;
  } else if (unit === 'month' || unit === 'year') {
    preferred ??= Number(date.slice(8));
    const month = shiftDate(date.slice(0, 8) + '01', delta, unit);
    const last = Number(shiftDate(shiftDate(month, 1, 'month'), -1, 'day').slice(8));
    date = month.slice(0, 8) + String(Math.min(last, preferred)).padStart(2, '0');
  } else {
    date = shiftDate(date, unit === 'week' ? 7 * delta : delta, 'day');
    preferred = undefined;
  }
  return date >= '1900-01-01' && date <= '2100-12-31' ? { date, time, preferred } : undefined;
}
export function localClock(at: number, zone: string): LocalClock {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const p = Object.fromEntries(parts.map((v) => [v.type, v.value]));
  return { date: [p.year, p.month, p.day].join('-'), time: [p.hour, p.minute, p.second].join(':') };
}
