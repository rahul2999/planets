import { localDate, type Place } from '../locations/places';
import { resolveWall } from '../locations/time';
import { calendar, dateISO, limbs, panchang, nextChange } from './calendar';
import { day, longitudeAt, difference, planets, stars, position, type Settings } from './sky';
import { signs } from './chart';
export type Table = { title: string; headers: string[]; rows: string[][] };
export const views = ['Panchang', 'Ephemeris', 'Exact transits', 'Hora ends'] as const;
export type MonthInput = { month: string; site: Place; settings: Settings; view: (typeof views)[number] };
export function bisect(a: number, b: number, changed: (t: number) => boolean) {
  while (b - a > 100) {
    const mid = Math.floor((a + b) / 2);
    if (changed(mid)) b = mid;
    else a = mid;
  }
  return b;
}
const keys = Object.keys(limbs(0, 0)) as (keyof ReturnType<typeof limbs>)[];
export function monthTable({ month, site, settings, view }: MonthInput): Table {
  const [y, m] = month.split('-').map(Number);
  if (!Number.isInteger(y) || y < 1900 || y > 2100 || !Number.isInteger(m) || m < 1 || m > 12)
    throw Error('Invalid month');
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const midnight = (d: number) => {
    const date = dateISO(Date.UTC(y, m - 1, d));
    for (let h = 0; h <= 48; h++) {
      const value = resolveWall(
        h < 24 ? date : dateISO(Date.UTC(y, m - 1, d + 1)),
        String(h % 24).padStart(2, '0') + ':00',
        site.zone,
      )[0];
      if (value !== undefined) return value;
    }
    throw Error('Date unavailable');
  };
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const clock = (t?: number) => (t === undefined ? '—' : fmt.format(t));
  const starts = Array.from({ length: count + 1 }, (_, i) => midnight(i + 1));
  if (view === 'Exact transits') return monthlyTransits(starts[0], starts[count], site, settings, clock);
  const hourly = view === 'Hora ends',
    ephem = view === 'Ephemeris';
  const headers = hourly
    ? ['Date', 'Hora', 'Lord', 'End']
    : ephem
      ? ['Noon', ...planets]
      : [
          'Date',
          'Weekday',
          ...keys,
          'Sunrise',
          'Sunset',
          'Moonrise',
          'Moonset',
          'Rahu',
          'Gulika',
          'Yamaganda',
        ];
  const rows: string[][] = [];
  for (let d = 1; d <= count; d++) {
    const iso = dateISO(Date.UTC(y, m - 1, d)),
      noon = resolveWall(iso, '12:00', site.zone)[0];
    if (noon === undefined) continue;
    const label = iso.slice(-2);
    if (ephem) {
      rows.push([label, ...planets.map((_, i) => position(longitudeAt(noon, i, settings)))]);
      continue;
    }
    const { times, periods, horas } = calendar(noon, site, settings);
    if (hourly) {
      horas.forEach(([name, , end], i) => {
        rows.push([
          label,
          String(i + 1),
          name,
          clock(end) + (localDate(new Date(end), site.zone) > Date.parse(iso) ? ' +1' : ''),
        ]);
      });
      continue;
    }
    const changes = keys.map((k) => {
      let at = starts[d - 1];
      const values = [];
      while (at < starts[d]) {
        const end = nextChange(at, k, settings);
        values.push(panchang(at, settings)[k] + (end < starts[d] ? ' → ' + clock(end) : ''));
        at = end + 1;
      }
      return values.join(' · ');
    });
    rows.push([
      label,
      new Date(iso).toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }),
      ...changes,
      ...Object.values(times).map(clock),
      ...[0, 2, 1].map((i) => (periods[i] ? clock(periods[i][1]) + '–' + clock(periods[i][2]) : '—')),
    ]);
  }
  return { title: view + ' · ' + month, headers, rows };
}
function monthlyTransits(
  start: number,
  end: number,
  site: Place,
  settings: Settings,
  clock: (ms: number) => string,
): Table {
  const events: { at: number; body: string; label: string }[] = [];
  const long = (t: number, i: number) => longitudeAt(t, i, settings);
  const positions = (ms: number) => planets.map((_, i) => long(ms, i));
  let a = start - 1,
    p = positions(a);
  while (a < end - 1) {
    const b = Math.min(a + day / 8, end - 1),
      q = positions(b);
    for (const [i, body] of planets.entries()) {
      for (const [kind, list] of [
        ['Sign', signs],
        ['Star', stars],
      ] as const) {
        const sector = (v: number) => Math.floor((v * list.length) / 360);
        if (sector(p[i]) !== sector(q[i]))
          events.push({
            at: bisect(a, b, (t) => sector(long(t, i)) !== sector(p[i])),
            body,
            label: kind + ' · ' + list[sector(q[i])],
          });
      }
      if (i > 6) continue;
      for (let j = 0; j < 9; j++) {
        if (j === i) continue;
        for (const angle of [0, 60, 90, 120, 180, 210, 240, 270]) {
          if ((angle === 0 || angle === 180) && j < i) continue;
          const x = difference(p[j] - p[i], angle),
            y = difference(q[j] - q[i], angle);
          if (Math.abs(x - y) > 180 || x < 0 === y < 0) continue;
          const at = bisect(a, b, (t) => difference(long(t, j) - long(t, i), angle) < 0 !== x < 0);
          events.push({
            at,
            body,
            label: (angle ? angle + '° · H' + (angle / 30 + 1) : 'Conjunction') + ' · ' + planets[j],
          });
        }
      }
    }
    p = q;
    a = b;
  }
  return {
    title: 'Exact transits',
    headers: ['Local time', 'From', 'Event'],
    rows: events
      .sort((a, b) => a.at - b.at)
      .map(({ at, body, label }) => [
        dateISO(localDate(new Date(at), site.zone)).slice(-2) + ' ' + clock(at),
        body,
        label,
      ]),
  };
}
