import { day, longitudeAt, planets } from './sky';
import { type CrossingQuery, type Crossing, sweep } from './crossings';
import { interval, lunarPushkara } from './bhaga';
import {
  gandanta,
  gandantaEdges,
  pushkaraNavamsha,
  pushkaraNavamshaEdges,
  pushkaraBhaga,
  pushkaraBhagaEdges,
  bhagaEdges,
} from './sensitive';

// A fast transit can enter and leave in the same sample. Sort the exact cuts
// before pairing them, especially for retrograde motion and the 360° seam.
export function visits(
  start: number,
  end: number,
  cuts: number[],
  inside: (time: number) => boolean,
  body: string,
  kind: string,
) {
  const rows: Crossing[] = [];
  let entry = inside(start) ? start : undefined;
  for (const at of cuts.sort((a, b) => a - b)) {
    if (inside(at)) {
      entry ??= at;
    } else if (entry !== undefined) {
      rows.push({ body, label: kind, kind, at: entry, until: at, active: entry === start });
      entry = undefined;
    }
  }
  if (entry !== undefined && entry < end)
    rows.push({ body, label: kind, kind, at: entry, until: end, active: entry === start, continues: true });
  return rows;
}

export function sensitiveCrossings({ start, days, planet, settings }: CrossingQuery, bindu: number) {
  const end = start + days * day;
  const rows: Crossing[] = [];
  planets.forEach((body, i) => {
    if (planet && body !== planet) return;
    const angle = (t: number) => longitudeAt(t, i, settings);
    const rules: [string, number[], (v: number) => boolean][] = [
      ['Gandanta', gandantaEdges, gandanta],
      ['Pushkara Navamsha', pushkaraNavamshaEdges, pushkaraNavamsha],
      ['Pushkara Bhaga', pushkaraBhagaEdges, pushkaraBhaga],
    ];
    if (i === 1)
      rules.push([
        'Lunar Bhaga',
        bhagaEdges(lunarPushkara),
        (a) => interval(a, lunarPushkara[Math.floor(a / 30)], 'End').inside,
      ]);
    const edges = [...new Set([bindu, ...rules.flatMap((r) => r[1])])];
    const hits: { at: number; edge: number }[] = [];
    sweep(start, end, angle, edges, (at, edge, direct) => {
      if (edge === bindu)
        rows.push({
          at,
          body,
          kind: 'Bhrigu Bindu',
          label: 'Bhrigu Bindu · ' + (direct ? 'Direct' : 'Retrograde'),
        });
      hits.push({ at, edge });
    });
    for (const [name, limits, inside] of rules) {
      const cuts = hits.filter((h) => limits.includes(h.edge)).map((h) => h.at);
      rows.push(...visits(start, end, cuts, (t) => inside(angle(t)), body, name));
    }
  });
  return rows.sort((a, b) => a.at - b.at);
}
