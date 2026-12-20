import { day, sky, type Settings } from './sky';
export type CivilDate = {
  year: number;
  month: number;
  day: number;
  era: 'BCE' | 'CE';
  calendar: 'Julian' | 'Gregorian';
};
const floor = Math.floor;
// March-based year and floor division also work before the Julian day epoch.
export function civilDay(date: CivilDate) {
  const { year, month: m, day: d, era, calendar } = date;
  if (![year, m, d].every(Number.isInteger) || year < 1 || year > 5400 || m < 1 || m > 12) return;
  const y = era === 'BCE' ? 1 - year : year;
  const g = calendar === 'Gregorian';
  const leap = y % 4 === 0 && (!g || y % 100 !== 0 || y % 400 === 0);
  if (d < 1 || d > [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) return;
  const a = floor((14 - m) / 12);
  const k = y + 4800 - a;
  const months = m + 12 * a - 3;
  return (
    d +
    floor((153 * months + 2) / 5) +
    365 * k +
    floor(k / 4) +
    (g ? -floor(k / 100) + floor(k / 400) - 32045 : -32083)
  );
}
export function civilFromDay(j: number, calendar: CivilDate['calendar']): CivilDate {
  const g = calendar === 'Gregorian';
  const a = j + 32044;
  const b = g ? floor((4 * a + 3) / 146097) : 0;
  const c = g ? a - floor((146097 * b) / 4) : j + 32082;
  const d = floor((4 * c + 3) / 1461);
  const e = c - floor((1461 * d) / 4);
  const m = floor((5 * e + 2) / 153);
  const year = 100 * b + d - 4800 + floor(m / 10);
  return {
    year: year > 0 ? year : 1 - year,
    era: year > 0 ? 'CE' : 'BCE',
    month: m + 3 - 12 * floor(m / 10),
    day: e - floor((153 * m + 2) / 5) + 1,
    calendar,
  };
}
export function historical(
  date: CivilDate,
  time: string,
  offsetMinutes: number,
  lat: number,
  lon: number,
  settings?: Settings,
) {
  const j = civilDay(date);
  if (j === undefined || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)) return;
  if (
    ![offsetMinutes, lat, lon].every(Number.isFinite) ||
    Math.abs(offsetMinutes) > 840 ||
    Math.abs(lat) >= 90 ||
    Math.abs(lon) > 180
  )
    return;
  const [h, m, s = 0] = time.split(':').map(Number);
  const instant = (j - 2440588) * day + Math.round(((h * 60 + m - offsetMinutes) * 60 + s) * 1000);
  const data = sky(instant, { name: 'Historical chart', zone: 'UTC', lat, lon }, settings);
  if (![data.asc, ...data.longitudes].every(Number.isFinite)) return;
  return {
    data,
    jd: instant / day + 2440587.5,
    alternate: civilFromDay(j, date.calendar === 'Julian' ? 'Gregorian' : 'Julian'),
  };
}
