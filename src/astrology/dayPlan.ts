import { calendar, choghadiya, dateISO, type Window } from './calendar';
import { day, horizon, planets, type Settings } from './sky';
import { signs } from './chart';
import { observance } from './observance';
import { localDate, type Place } from '../locations/places';
import { resolveWall } from '../locations/time';

export function lagnaPeriods(start: number, end: number, site: Place, settings: Settings) {
  const sign = (ms: number) => Math.floor(horizon(ms, site, settings).asc / 30);
  const result: Window[] = [];
  let from = start,
    current = sign(start);
  // Bracket each change, then find the first second of the new sign.
  for (let t = start; t < end; ) {
    const next = Math.min(t + 120000, end);
    if (sign(next) !== current) {
      let lo = t,
        hi = next;
      while (hi - lo > 500) {
        const mid = (lo + hi) / 2;
        if (sign(mid) === current) lo = mid;
        else hi = mid;
      }
      result.push([signs[current], from, hi]);
      current = sign(hi);
      from = hi;
    }
    t = next;
  }
  if (from < end) result.push([signs[current], from, end]);
  return result;
}

export function intervals(hours: Window[], count: number, label: (i: number) => string): Window[] {
  return Array.from({ length: hours.length === 24 ? 2 * count : 0 }, (_, i) => {
    const base = i < count ? 0 : 12;
    const start = hours[base][1],
      length = (hours[base + 11][2] - start) / count;
    return [label(i), start + (i % count) * length, start + ((i % count) + 1) * length];
  });
}
export function cuts(start: number, end: number, periods: Window[]) {
  const edges = [
    start,
    ...periods.flatMap(([, a, b]) => [a, b]).filter((t) => t > start && t < end),
    end,
  ].sort((a, b) => a - b);
  return edges.filter((t, i) => !i || t - edges[i - 1] > 1);
}
export const active = (periods: Window[], at: number) =>
  periods.filter(([, a, b]) => a <= at && at < b).map(([name]) => name);
export function dayPlan(
  at: number,
  site: Place,
  settings: Settings,
  overlay?: (hours: Window[]) => Window[],
) {
  const civil = localDate(new Date(at), site.zone);
  const noon = (date: number) => resolveWall(dateISO(date), '12:00', site.zone)[0];
  const today = calendar(at, site, settings);
  const date = today.times.Sunrise !== undefined && at < today.times.Sunrise ? civil - day : civil;
  const anchor = noon(date);
  if (anchor === undefined) return;
  const data = date === civil ? today : calendar(anchor, site, settings);
  const hours = data.horas;
  if (hours.length !== 24) return;
  const start = hours[0][1],
    end = hours[23][2];
  if (at < start || at >= end) return;
  const lagna = lagnaPeriods(start, end, site, settings);
  const slots = choghadiya(hours);
  const muhurtas = intervals(hours, 15, (i) => (i < 15 ? 'Day ' : 'Night ') + ((i % 15) + 1));
  const special = [
    ...data.periods,
    ...[-1, 0, 1].flatMap((offset) => {
      const ms = noon(date + offset * day);
      return ms === undefined
        ? []
        : observance(ms, site, settings, offset === 0 ? hours : calendar(ms, site, settings).horas).windows;
    }),
  ].filter(([, a, b]) => a < end && b > start);
  const extra = overlay?.(hours) ?? [];
  const edges = cuts(start, end, [...lagna, ...hours, ...slots, ...muhurtas, ...special, ...extra]);
  const rows = edges.slice(1).map((to, i) => {
    const from = edges[i],
      mid = (from + to) / 2;
    const tags = active(special, mid);
    const excluded = tags.filter((name) =>
      ['Rahu Kalam', 'Gulika', 'Yamaganda', 'Dur Muhurta', 'Varjyam'].includes(name),
    );
    return {
      from,
      to,
      lagna: active(lagna, mid)[0],
      lord: active(hours, mid)[0],
      slot: active(slots, mid)[0],
      muhurta: active(muhurtas, mid)[0],
      excluded,
      tags: tags.filter((x) => !excluded.includes(x)),
      extra: active(extra, mid),
    };
  });
  return { rows, hours, lagna, start, end, weekday: planets.indexOf(hours[0][0]) };
}
