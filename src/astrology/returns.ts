import { signOf } from './placements';
import { day, difference, longitudeAt, type Sky } from './sky';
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
    while (hi - lo > 250) {
      const mid = (lo + hi) / 2;
      if (residual(mid) >= 0 === up) hi = mid;
      else lo = mid;
    }
    const at = Math.round((lo + hi) / 2);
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

export type DatedReturn = Crossing & { entered?: number };

export function returnTarget(hit: Crossing) {
  return hit.kind === 'Nodal reversal' ? 8 : hit.body;
}

// Look backwards from the unchanged degree crossing. A retrograde pass
// may have a different sign entry from the first pass of the same cycle.
export function entryForReturn(birth: Sky, hit: Crossing) {
  const angle = (at: number) => longitudeAt(at, hit.body, birth.settings);
  const target = signOf(birth.longitudes[returnTarget(hit)]);
  let value = angle(hit.at);
  if (signOf(value) !== target) return;
  let inside = hit.at;
  while (inside > birth.at) {
    // Near a boundary use the transit finder's six-hour sampling.
    const near = Math.abs((value % 30) - 15) > 14;
    let before = Math.max(birth.at, inside - (near ? day / 4 : 2 * day));
    value = angle(before);
    if (signOf(value) !== target) {
      while (inside - before > 1) {
        const mid = Math.floor((before + inside) / 2);
        if (signOf(angle(mid)) === target) inside = mid;
        else before = mid;
      }
      return inside;
    }
    inside = before;
  }
}
