import {
  Observer,
  SearchGlobalSolarEclipse,
  SearchLunarEclipse,
  SearchLocalSolarEclipse,
} from 'astronomy-engine';
import { day, difference, horizon, longitudeAt, norm, type Sky } from './sky';
import { bisect } from './month';
import { localDate } from '../locations/places';
import { resolveWall } from '../locations/time';
import { divide } from './varga';
import type { Division } from './divisions';

export const kinds = [
  'Solar return',
  'Solar progression',
  'Tithi Pravesha',
  'Yoga Pravesha',
  'Nakshatra Pravesha',
  'Aries ingress',
  'Capricorn ingress',
  'Solar month',
  'Full Moon',
  'Annual Full Moon',
  'Lunar new year',
  'New Moon',
  'Lunar day',
  'Financial year',
  'Conjunction',
  'Opposition',
  'Target longitude',
  'Division change',
  'Star change',
  'Lunar eclipse',
  'Global solar eclipse',
  'Local solar eclipse',
  'Life cycle',
] as const;
export type EventKind = (typeof kinds)[number];
export const steps = ['Year', 'Month', '2.5 days', '5 hours', '25 minutes', '2 minutes'];
export type Query = {
  data: Sky;
  kind: EventKind;
  at: number;
  body: number;
  other: number;
  angle: number;
  division: Division;
  parts: number;
  mean: boolean;
  years: number;
};
const min = Date.UTC(1900, 0),
  max = Date.UTC(2101, 0);
export const inRange = (t: number) => t >= min && t < max;

export function boundary(at: number, dir: number, step: number, test: (t: number) => number, limit: number) {
  let from = at;
  const initial = test(at);
  for (let i = 0; i < limit; i++) {
    const to = from + dir * step;
    if (!inRange(to)) break;
    if (test(to) !== initial)
      return dir > 0
        ? bisect(from, to, (t) => test(t) !== initial)
        : bisect(to, from, (t) => test(t) === initial);
    from = to;
  }
}
export function change(
  s: Sky,
  at: number,
  dir: number,
  body: number,
  map: (x: number) => number,
  parts: number,
) {
  const speed = [1.1, 19, 1.2, 3, 2, 0.5, 0.3, 0.5, 0.5, 600][body];
  const step = day * Math.min(body === 9 ? 1 / 240 : body === 1 ? 0.15 : 2, 8 / (parts * speed));
  return boundary(
    at,
    dir,
    step,
    (t) => map(body === 9 ? horizon(t, s.site, s.settings).asc : longitudeAt(t, body, s.settings)),
    12000,
  );
}
// Bracket a crossing without mistaking the opposite point for a wrap.
export function crossing(
  at: number,
  dir: number,
  fn: (t: number) => number,
  step: number,
  accept: (t: number) => boolean = () => true,
  limit = 16000,
) {
  let a = at,
    va = difference(fn(a), 0);
  for (let i = 0; i < limit; i++) {
    const b = a + dir * step;
    if (!inRange(b)) break;
    const vb = difference(fn(b), 0);
    if (Math.abs(va - vb) < 180 && va < 0 !== vb < 0) {
      const left = dir > 0 ? va : vb;
      const t = bisect(Math.min(a, b), Math.max(a, b), (ms) => difference(fn(ms), 0) < 0 !== left < 0);
      if (accept(t)) return t;
    }
    a = b;
    va = vb;
  }
}
function eclipse(q: Query, dir: number) {
  const { site } = q.data;
  const next = (ms: number) =>
    q.kind === 'Local solar eclipse'
      ? +SearchLocalSolarEclipse(new Date(ms), new Observer(site.lat, site.lon, 0)).peak.time.date
      : q.kind === 'Global solar eclipse'
        ? +SearchGlobalSolarEclipse(new Date(ms)).peak.date
        : +SearchLunarEclipse(new Date(ms)).peak.date;
  if (dir === 1) return next(q.at + 1000);
  for (let days = 400; days < 40000; days *= 2) {
    let t = next(q.at - days * day);
    if (t >= q.at) continue;
    for (;;) {
      const following = next(t + day);
      if (following >= q.at) return t;
      t = following;
    }
  }
}
function find(q: Query, dir: number): number | undefined {
  const { at, kind, body, other, data: s, parts, division } = q;
  const lon = (t: number, i = 0) => longitudeAt(t, i, s.settings);
  const sun = (t: number) => lon(t);
  const birthSun = s.longitudes[0],
    birthMoon = s.longitudes[1];
  if (kind.endsWith('eclipse')) return eclipse(q, dir);
  if (kind === 'Life cycle') {
    const d = new Date(s.at);
    d.setUTCFullYear(d.getUTCFullYear() + dir * q.years);
    return +d;
  }
  if (kind === 'Financial year') {
    const y = new Date(localDate(new Date(at), s.site.zone)).getUTCFullYear();
    const first = (year: number) => resolveWall(year + '-04-01', '00:00', s.site.zone)[0];
    return first(y + (dir > 0 ? (first(y) <= at ? 1 : 0) : first(y) > at ? -1 : 0));
  }
  if (kind === 'Division change' || kind === 'Star change') {
    const star = kind === 'Star change';
    return change(
      s,
      at,
      dir,
      body,
      (x) => (star ? Math.floor((x * 27) / 360) : Math.floor(divide(x, division) / 30)),
      star ? 3 : Number(division.slice(1)),
    );
  }
  if (kind === 'Conjunction' || kind === 'Opposition') {
    if (body === other || (body >= 7 && other >= 7)) return;
    return crossing(
      at,
      dir,
      (t) => lon(t, body) - lon(t, other) - (kind === 'Opposition' ? 180 : 0),
      day * (body === 1 || other === 1 ? 0.25 : 1),
    );
  }
  if (kind === 'Target longitude')
    return crossing(at, dir, (t) => lon(t, body) - q.angle, day * (body === 1 ? 0.25 : 1));
  if (kind === 'Solar return') {
    if (q.mean) {
      const period = (365.25636 * day) / parts;
      return s.at + (Math.floor((at - s.at) / period) + (dir > 0 ? 1 : 0)) * period;
    }
    const delta = 360 / parts;
    const origin = sun(at);
    const progress = norm(origin - birthSun);
    const remaining = progress % delta;
    const target = origin - remaining + (dir > 0 ? delta : 0);
    return crossing(
      at + (dir < 0 ? 250 : 0),
      dir,
      (t) => sun(t) - target,
      day * Math.min(1, delta / 4),
      undefined,
      410,
    );
  }
  if (kind === 'Solar progression')
    return crossing(s.at, dir, (t) => sun(t) - birthSun - (dir * 30) / Number(division.slice(1)), day);
  if (kind === 'Aries ingress' || kind === 'Capricorn ingress')
    return crossing(at, dir, (t) => sun(t) - (kind === 'Capricorn ingress' ? 270 : 0), day);
  if (kind === 'Solar month') return boundary(at, dir, day, (t) => Math.floor(sun(t) / 30), 40);
  const phase = (t: number) => norm(lon(t, 1) - sun(t));
  if (kind === 'Lunar day') return boundary(at, dir, day / 5, (t) => Math.floor(phase(t) / 12), 12);
  if (kind === 'Tithi Pravesha' && parts === 30)
    return boundary(at, dir, day / 5, (t) => Math.floor(norm(phase(t) - birthMoon + birthSun) / 12), 12);
  const annual =
    kind === 'Lunar new year' || kind === 'Annual Full Moon' || (kind.endsWith('Pravesha') && parts === 1);
  const sign = kind === 'Lunar new year' ? 11 : kind === 'Annual Full Moon' ? 0 : Math.floor(birthSun / 30);
  const angle = (t: number) => {
    if (kind === 'Yoga Pravesha') return lon(t, 1) + sun(t) - birthMoon - birthSun;
    if (kind === 'Nakshatra Pravesha') return lon(t, 1) - birthMoon;
    if (kind === 'Tithi Pravesha') return phase(t) - birthMoon + birthSun;
    return phase(t) - (kind.includes('Full Moon') ? 180 : 0);
  };
  return crossing(at, dir, angle, day, (t) => !annual || Math.floor(sun(t) / 30) === sign, 1300);
}
export type BirthdayMethod = 'Tithi Pravesha' | 'Nakshatra Pravesha';
export function nextBirthday(data: Sky, kind: BirthdayMethod, after: number) {
  const at = Math.max(after, data.at + 300 * day);
  if (!inRange(at)) return;
  const when = find(
    { data, at, kind, parts: 1, body: 1, other: 0, angle: 0, division: 'D1', mean: false, years: 1 },
    1,
  );
  return when === undefined ? undefined : Math.round(when);
}
export function eventPair(q: Query) {
  return [-1, 1].map((dir) => {
    const t = find(q, dir);
    return t !== undefined && inRange(t) ? Math.round(t) : undefined;
  });
}

// Keep the following interval separate. Successive lunar, ingress and return gaps vary.
export function eventWindow(q: Query) {
  const pair = eventPair(q);
  const start = pair[1];
  if (start === undefined || q.kind === 'Life cycle' || q.kind === 'Solar progression') return pair;
  const after = find({ ...q, at: start + 1000 }, 1);
  if (after !== undefined && after > start && inRange(after)) pair.push(Math.round(after));
  return pair;
}
