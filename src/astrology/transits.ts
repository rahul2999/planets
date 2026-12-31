import { SearchGlobalSolarEclipse, SearchLunarEclipse } from 'astronomy-engine';
import { signs } from './chart';
import { day, difference, longitudeAt, norm, planets, stars, type Settings } from './sky';

export interface SearchInput {
  start: number;
  settings: Settings;
  natal: number[];
  days?: 31 | 34 | 90 | 366;
}
export interface Transit {
  at: number;
  body: string;
  type: 'Sign' | 'Nakshatra' | 'Station' | 'Natal contact' | 'Lunar phase' | 'Conjunction';
  other?: string;
  label: string;
}

// Resolve to the first whole second the chart clock can reproduce.
export function refine(from: number, to: number, changed: (t: number) => boolean) {
  let left = Math.floor(from / 1000);
  let right = Math.ceil(to / 1000);
  while (right - left > 1) {
    const mid = Math.floor((left + right) / 2);
    if (changed(mid * 1000)) right = mid;
    else left = mid;
  }
  return right * 1000;
}

// Six-hour brackets keep even the Moon's motion below a single Nakshatra.
// Reject jumps through the opposite point when testing signed separations.
export function searchTransits({ start, settings, natal, days = 31 }: SearchInput) {
  const events: Transit[] = [];
  const step = day / 4;
  const end = start + days * day;
  const targets = [...planets, 'Lagna'];
  planets.forEach((body, i) => {
    const at = (t: number) => longitudeAt(t, i, settings);
    const speed = (t: number) => difference(at(t + day / 48), at(t - day / 48));
    const checkStation = i >= 2 && i <= 6;
    let prev = at(start);
    let backwards = checkStation && speed(start) < 0;
    for (let t = start + step; t <= end; t += step) {
      const from = t - step;
      const next = at(t);
      for (const [type, list] of [
        ['Sign', signs],
        ['Nakshatra', stars],
      ] as const) {
        const index = (angle: number) => Math.floor((angle * list.length) / 360);
        const initial = index(prev);
        if (initial !== index(next)) {
          const time = refine(from, t, (ms) => index(at(ms)) !== initial);
          events.push({ at: time, body, type, label: 'Enters ' + list[index(next)] });
        }
      }
      natal.forEach((target, j) => {
        const a = difference(prev, target);
        const b = difference(next, target);
        if (Math.abs(a - b) < 180 && a < 0 !== b < 0) {
          const time = refine(from, t, (ms) => difference(at(ms), target) < 0 !== a < 0);
          events.push({ at: time, body, type: 'Natal contact', label: 'Meets natal ' + targets[j] });
        }
      });
      if (checkStation && speed(t) < 0 !== backwards) {
        const time = refine(from, t, (ms) => speed(ms) < 0 !== backwards);
        backwards = !backwards;
        events.push({
          at: time,
          body,
          type: 'Station',
          label: backwards ? 'Turns retrograde' : 'Turns direct',
        });
      }
      if (i === 1) {
        const phase = (ms: number) => Math.floor(norm(at(ms) - longitudeAt(ms, 0, settings)) / 90);
        const initial = phase(from);
        const final = phase(t);
        if (initial !== final) {
          const time = refine(from, t, (ms) => phase(ms) !== initial);
          events.push({
            at: time,
            body,
            type: 'Lunar phase',
            label: ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'][final],
          });
        }
      }
      prev = next;
    }
  });
  let last = planets.map((_, i) => longitudeAt(start, i, settings));
  for (let ms = start + step; ms <= end; ms += step) {
    const next = planets.map((_, i) => longitudeAt(ms, i, settings));
    for (let i = 0; i < 7; i++)
      for (let j = i + 1; j < 9; j++) {
        const a = difference(last[i], last[j]),
          b = difference(next[i], next[j]);
        if (Math.abs(a - b) >= 180 || a < 0 === b < 0) continue;
        const at = refine(
          ms - step,
          ms,
          (t) => difference(longitudeAt(t, i, settings), longitudeAt(t, j, settings)) < 0 !== a < 0,
        );
        events.push({
          at,
          body: planets[i],
          other: planets[j],
          type: 'Conjunction',
          label: 'Meets ' + planets[j],
        });
      }
    last = next;
  }
  return events.sort((a, b) => a.at - b.at);
}

export function eclipsePeaks(start: number) {
  return [
    ['Solar', SearchGlobalSolarEclipse(new Date(start))],
    ['Lunar', SearchLunarEclipse(new Date(start))],
  ] as const;
}

export function retrogrades(start: number, end: number, events: Transit[], settings: Settings) {
  return planets
    .slice(2, 7)
    .flatMap((name, j) => {
      const times = events.filter((e) => e.body === name && e.type === 'Station').map((e) => e.at);
      const cuts = [start, ...times, end];
      return cuts.slice(1).flatMap((to, k) => {
        const from = cuts[k];
        const mid = (from + to) / 2;
        const speed = difference(
          longitudeAt(mid + day / 48, j + 2, settings),
          longitudeAt(mid - day / 48, j + 2, settings),
        );
        return speed < 0 ? [{ from, to, name }] : [];
      });
    })
    .sort((a, b) => a.from - b.from);
}
export function saturnCycles({ start, settings, natal }: SearchInput) {
  const base = Math.floor(natal[1] / 30);
  const origin = Math.max(Date.UTC(1900, 0), start - 3 * 365.25 * day);
  const end = Math.min(Date.UTC(2101, 0), start + 31 * 365.25 * day);
  const signAt = (t: number) => Math.floor(longitudeAt(t, 6, settings) / 30);
  const intervals: {
    from: number;
    to: number;
    sign: string;
    phase: string;
    again: boolean;
    partial: boolean;
  }[] = [];
  const seen = new Set<number>();
  let from = origin;
  let sign = signAt(from);
  for (let at = origin; at < end; ) {
    const next = Math.min(at + 2 * day, end);
    const after = signAt(next);
    if (after !== sign || next === end) {
      const to = after === sign ? end : refine(at, next, (t) => signAt(t) !== sign);
      const n = ((sign + 12 - base) % 12) + 1;
      const phase = (
        {
          12: 'Sade Sati · rising',
          1: 'Sade Sati · peak / Kantaka',
          2: 'Sade Sati · setting',
          4: 'Dhaiya / Kantaka',
          7: 'Kantaka',
          8: 'Ashtama Shani / Dhaiya',
          10: 'Kantaka',
        } as Record<number, string>
      )[n];
      if (phase && to > start)
        intervals.push({
          from,
          to,
          sign: signs[sign],
          phase,
          again: seen.has(sign),
          partial: from === origin || to === end,
        });
      // Only a return from a neighbouring sign within this local pass is a re-entry.
      seen.delete((sign + 6) % 12);
      seen.add(sign);
      sign = after;
      from = to;
    }
    at = next;
  }
  return intervals;
}
