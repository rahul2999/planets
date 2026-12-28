import { type Crossing, type CrossingQuery, sweep } from './crossings';
import { visits } from './zoneVisits';
import { day, difference, longitudeAt, planets, position } from './sky';
import { signs } from './chart';
import { bisect } from './month';
import { peakDegrees, combustionLimit, signOf } from './placements';
import { divide } from './varga';

// Movable signs repeat in the first ninth, fixed in the fifth and dual in the ninth.
const matchedEdges = Array.from({ length: 12 }, (_, sign) => {
  const index = sign * 9 + (sign % 3) * 4;
  return [(index * 10) / 3, (((index + 1) * 10) / 3) % 360];
}).flat();

export function conditionVisits({ start, days, planet, settings }: CrossingQuery) {
  const end = start + days * day;
  const rows: Crossing[] = [];
  planets.forEach((body, i) => {
    if (planet && planet !== body) return;
    const angle = (t: number) => longitudeAt(t, i, settings);
    // Split adjacent matching ninths at the sign change (e.g. Pisces to Aries).
    const cuts = [start, end];
    sweep(start, end, angle, [...new Set(matchedEdges)], (at) => cuts.push(at));
    cuts.sort((a, b) => a - b);
    for (let j = 1; j < cuts.length; j++) {
      const at = cuts[j - 1],
        until = cuts[j];
      const v = angle(at);
      if (at < until && signOf(v) === signOf(divide(v, 'D9'))) {
        rows.push({
          body,
          kind: 'Vargottama',
          label: 'Vargottama · ' + signs[signOf(v)],
          at,
          until,
          active: at === start,
          continues:
            until === end &&
            signOf(angle(end)) === signOf(v) &&
            signOf(divide(angle(end), 'D9')) === signOf(v),
        });
      }
    }
    // The seven visible planets have peak degrees in the chart's dignity table.
    if (i >= peakDegrees.length) return;
    for (const kind of ['Exaltation', 'Debilitation']) {
      const peak = (peakDegrees[i] + (kind === 'Exaltation' ? 0 : 180)) % 360;
      const sign = signOf(peak);
      const limits = [sign * 30, ((sign + 1) * 30) % 360, peak];
      const changes: number[] = [];
      sweep(start, end, angle, limits, (at, edge, direct) => {
        if (edge === peak)
          rows.push({
            at,
            body,
            kind,
            label: kind + ' degree · ' + position(peak) + ' · ' + (direct ? 'Direct' : 'Retrograde'),
          });
        else changes.push(at);
      });
      for (const row of visits(start, end, changes, (t) => signOf(angle(t)) === sign, body, kind))
        rows.push({ ...row, label: kind + ' · ' + signs[sign] });
    }
    if (i === 0) return;
    // Test the full condition, including a possible threshold change at a station.
    const combust = (t: number) => {
      const retrograde = (i === 3 || i === 5) && difference(angle(t + day / 48), angle(t - day / 48)) < 0;
      return Math.abs(difference(angle(t), longitudeAt(t, 0, settings))) < combustionLimit(i, retrograde);
    };
    const boundaries: number[] = [];
    let before = combust(start);
    for (let from = start; from < end; from += day / 4) {
      const to = Math.min(end, from + day / 4);
      const after = combust(to);
      if (before !== after) boundaries.push(bisect(from, to, (t) => combust(t) === after));
      before = after;
    }
    rows.push(...visits(start, end, boundaries, combust, body, 'Combustion'));
  });
  return rows.sort((a, b) => a.at - b.at);
}
