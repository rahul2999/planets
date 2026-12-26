import type { Place } from '../locations/places';
import { atSite, horizon, luminaries, mansion, type Settings, type Sky, planets } from './sky';
import { signs } from './chart';
import { divide } from './varga';
import { current, dasha, children } from './timing';

export type Interval = { start: number; end: number; site: Place; settings?: Settings };
export function candidatePeriods(s: Sky, at: number) {
  if (at < s.at) return 'Before birth';
  const major = current(at, dasha(s.at, s.longitudes[1], s.settings.year));
  const minor = major && current(at, children(major));
  return major && minor ? planets[major.lord] + ' / ' + planets[minor.lord] : 'Outside cycle';
}

export const points = ['D1 Lagna', 'D9 Lagna', 'Moon sign', 'Moon Pada'];
export function birthChanges({ start, end, site, settings }: Interval) {
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    !Number.isInteger(start / 1000) ||
    !Number.isInteger(end / 1000) ||
    end <= start ||
    end - start > 27 * 3600000
  )
    throw new RangeError('Invalid birth interval');
  const options = atSite(site, settings);
  const states = (at: number) => {
    const { asc } = horizon(at, site, options);
    const moon = luminaries(at, options)[1],
      star = mansion(moon);
    return [
      signs[Math.floor(asc / 30)],
      signs[Math.floor(divide(asc, 'D9') / 30)],
      signs[Math.floor(moon / 30)],
      star.name + ' ' + star.pada,
    ];
  };
  const changes: { at: number; point: string; before: string; after: string }[] = [];
  let previous = states(start);
  for (let t = start; t < end; t += 60000) {
    const right = Math.min(t + 60000, end),
      next = states(right);
    for (const [i, point] of points.entries()) {
      if (next[i] === previous[i]) continue;
      // Return the first whole second observed on the new side.
      let lo = t,
        hi = right;
      while (hi - lo > 1000) {
        const mid = lo + 1000 * Math.floor((hi - lo) / 2000);
        if (states(mid)[i] === previous[i]) lo = mid;
        else hi = mid;
      }
      changes.push({ at: hi, point, before: previous[i], after: next[i] });
    }
    previous = next;
  }
  return changes.sort((a, b) => a.at - b.at);
}
