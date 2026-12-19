import { SearchGlobalSolarEclipse, SearchLunarEclipse } from 'astronomy-engine';
import { signs } from './chart';
import { day, difference, longitudeAt, norm, planets, stars, type Settings } from './sky';

export interface SearchInput {
  start: number;
  settings: Settings;
  natal: number[];
}
export interface Transit {
  at: number;
  body: string;
  type: 'Sign' | 'Nakshatra' | 'Station' | 'Natal contact' | 'Lunar phase';
  label: string;
}

function refine(from: number, to: number, changed: (t: number) => boolean) {
  while (to - from > 1000) {
    const mid = Math.floor((from + to) / 2);
    if (changed(mid)) to = mid;
    else from = mid;
  }
  return to;
}

// Six-hour brackets keep even the Moon's motion below a single Nakshatra.
// Reject jumps through the opposite point when testing signed separations.
export function searchTransits({ start, settings, natal }: SearchInput) {
  const events: Transit[] = [];
  const step = day / 4;
  const end = start + 31 * day;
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
  return events.sort((a, b) => a.at - b.at);
}

export function eclipsePeaks(start: number) {
  return [
    ['Solar', SearchGlobalSolarEclipse(new Date(start))],
    ['Lunar', SearchLunarEclipse(new Date(start))],
  ] as const;
}
