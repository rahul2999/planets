import { refine } from './transits';
import { signOf } from './placements';
import { day, difference, longitudeAt, type Settings, type Sky } from './sky';
import { localClock } from '../locations/step';
import { resolveWall } from '../locations/time';
import { type dasha, children, current } from './timing';

export type ReturnKind = 'Saturn' | 'Jupiter' | 'Nodal return' | 'Nodal reversal';
export interface Crossing {
  at: number;
  kind: ReturnKind;
  cycle: number;
  pass: number;
  passes: number;
  retrograde: boolean;
  body: 4 | 6 | 7;
}
export function lifeEnd(data: Sky) {
  const cutoff = resolveWall('2101-01-01', '00:00', data.site.zone)[0] ?? Date.UTC(2101, 0, 1);
  return Math.min(cutoff, data.at + 120 * (data.settings.year ?? 365.25) * day);
}
export function ageAt(birth: number, at: number, zone: string) {
  const a = localClock(birth, zone).date,
    b = localClock(at, zone).date;
  return Number(b.slice(0, 4)) - Number(a.slice(0, 4)) - Number(b.slice(5) < a.slice(5));
}
export function periodAt(list: ReturnType<typeof dasha>, at: number) {
  const major = current(at, list);
  const minor = major && current(at, children(major));
  return major && minor ? { major, minor } : undefined;
}

// Match the period-change clock. Rounding a fractional boundary down can
// open the previous Mahadasha when the displayed time is entered again.
export function majorWindows(birth: Sky, list: ReturnType<typeof dasha>) {
  const end = lifeEnd(birth);
  const second = (at: number) => Math.ceil(at / 1000) * 1000;
  return list.flatMap((major) => {
    const at = second(Math.max(major.start, birth.at));
    const until = second(Math.min(major.end, end));
    return at < until ? [{ at, until, major }] : [];
  });
}

// Track total travel so a brief retrograde loop near birth is not a return.
// Within each approach, split at direction changes before solving for longitude.
export function crossings(start: number, end: number, body: 4 | 6 | 7, longitude: (ms: number) => number) {
  const nodes = body === 7,
    step = nodes ? 180 : 360,
    dir = nodes ? -1 : 1;
  const hits: Crossing[] = [];
  const initial = longitude(start);
  let arc = 0;
  function record(lo: number, hi: number, n: number, up: boolean) {
    const target = initial + dir * n * step;
    const residual = (t: number) => dir * difference(longitude(t), target);
    if (residual(lo) >= 0 === up || residual(hi) >= 0 !== up) return;
    const at = refine(lo, hi, (ms) => residual(ms) >= 0 === up);
    if (at >= end || at - (hits.at(-1)?.at ?? -Infinity) < 1000) return;
    const reversal = nodes && n % 2 === 1;
    hits.push({
      at,
      body,
      cycle: nodes ? Math.ceil(n / 2) : n,
      kind: nodes ? (reversal ? 'Nodal reversal' : 'Nodal return') : body === 4 ? 'Jupiter' : 'Saturn',
      pass: 1,
      passes: 1,
      retrograde: nodes ? up : !up,
    });
  }
  let last = start,
    prev = initial;
  for (let t = start; t < end; ) {
    const nearest = Math.max(1, Math.round(arc / step));
    const gap = Math.abs(arc - nearest * step);
    const next = Math.min(end, t + day * (gap > 12 ? 16 : gap > 1 ? 2 : 0.25));
    const value = longitude(next);
    const advance = dir * difference(value, prev);
    if (gap <= 1) {
      const target = initial + dir * nearest * step;
      const residual = (at: number) => dir * difference(longitude(at), target);
      const before = dir * difference(prev, longitude(last));
      if (before * advance < 0) {
        // Bracket a station. A shallow turn can cross twice between samples.
        let a = last,
          b = next;
        const high = before > 0;
        for (let i = 0; i < 24; i++) {
          const x = a + (b - a) / 3,
            y = b - (b - a) / 3;
          if (residual(x) < residual(y) === high) a = x;
          else b = y;
        }
        const turn = (a + b) / 2;
        record(last, turn, nearest, high);
        record(turn, next, nearest, !high);
      } else if (dir * difference(prev, target) >= 0 !== dir * difference(value, target) >= 0) {
        record(t, next, nearest, advance > 0);
      }
    }
    arc += advance;
    prev = value;
    last = t;
    t = next;
  }
  for (const hit of hits) {
    const group = hits.filter((r) => r.kind === hit.kind && r.cycle === hit.cycle);
    hit.passes = group.length;
    hit.pass = group.indexOf(hit) + 1;
  }
  return hits;
}

export function lifetimeReturns(data: Sky) {
  const end = lifeEnd(data);
  return ([4, 6, 7] as const)
    .flatMap((body) => crossings(data.at, end, body, (at) => longitudeAt(at, body, data.settings)))
    .sort((a, b) => a.at - b.at);
}

export interface SignChange {
  at: number;
  body: Crossing['body'];
  from: number;
  to: number;
}

// Use the transit finder's six-hour sampling close to either edge.
function signStep(angle: number) {
  return Math.abs((angle % 30) - 15) > 14 ? day / 4 : 2 * day;
}

// Pad the UTC year and filter the few hits by their actual local dates.
// This also handles zones where midnight on New Year's Day doesn't exist.
export function signChanges(year: number, zone: string, settings: Settings) {
  const start = Date.UTC(year, 0, 1) - day;
  const end = Date.UTC(year + 1, 0, 1) + day;
  const changes: SignChange[] = [];
  // Ketu is always opposite Rahu. Record both as one event.
  for (const body of [4, 6, 7] as const) {
    const angle = (ms: number) => longitudeAt(ms, body, settings);
    let previous = angle(start);
    for (let t = start; t < end; ) {
      const next = Math.min(end, t + signStep(previous));
      const value = angle(next);
      const from = signOf(previous);
      const to = signOf(value);
      if (from !== to) {
        const at = refine(t, next, (ms) => signOf(angle(ms)) !== from);
        if (localClock(at, zone).date.startsWith(String(year))) changes.push({ at, body, from, to });
      }
      previous = value;
      t = next;
    }
  }
  return changes.sort((a, b) => a.at - b.at);
}

// Walk back from a pass to its most recent entry, including re-entries
// during retrograde motion. Only needed when inspecting a single return.
export function entryForReturn(birth: Sky, hit: Crossing) {
  const angle = (at: number) => longitudeAt(at, hit.body, birth.settings);
  const to = signOf(birth.longitudes[hit.kind === 'Nodal reversal' ? 8 : hit.body]);
  let value = angle(hit.at);
  if (signOf(value) !== to) return;
  for (let t = hit.at; t > birth.at; ) {
    const previous = Math.max(birth.at, t - signStep(value));
    value = angle(previous);
    const from = signOf(value);
    if (from !== to) {
      const at = refine(previous, t, (ms) => signOf(angle(ms)) === to);
      return { at, body: hit.body, from, to };
    }
    t = previous;
  }
}
