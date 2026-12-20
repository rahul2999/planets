import { patyayini, shares } from './annual';
import { signs } from './chart';
import { levels, type Segment } from './dashas';
import { kalachakra } from './kalachakra';
import { planetaryPeriods, planetarySystems } from './planetaryPeriods';
import { rasiDasha } from './rasiDasha';
import { defaultDivision, signChoices, type SignChoice } from './signSystems';
import { signOf } from './placements';
import { planets, type Sky } from './sky';

export const compressionSystems = [...planetarySystems, ...signChoices, 'Patyayini'];
type Sequence = {
  rows: Segment[];
  total: number;
  children: (p: Segment, depth: number) => Segment[];
  reference: (p: Segment, depth: number) => number;
  label: (p: Segment, depth: number) => string;
  help: string;
};
function sequence(event: Sky, system: string, seed: number): Sequence {
  if (planetarySystems.includes(system)) return planetaryPeriods(event, system, seed);
  if (system === 'Patyayini') {
    const order = shares(event);
    const split = ({ first, last, index }: Segment) =>
      patyayini(order, { start: first, end: last, lead: index }).map((p) => ({
        first: p.start,
        last: p.end,
        index: p.lead,
        lord: p.lead,
      }));
    return {
      total: 1,
      rows: split({ first: 0, last: 1, index: 0, lord: 0 }),
      children: split,
      reference: (p) => {
        const name = order[p.index].name;
        return signOf(name === 'Lagna' ? event.asc : event.longitudes[planets.indexOf(name)]);
      },
      label: (p) => order[p.index].name,
      help: 'Shares use the gaps between the event Lagna and the seven classical planets in degree order.',
    };
  }
  const choice = signChoices.find((item) => item === system);
  if (!choice) throw new Error('Unknown period system');
  return signSequence(event, choice, seed);
}
function signSequence(event: Sky, choice: SignChoice, seed: number): Sequence {
  const division = defaultDivision(choice);
  const source = choice === 'Kalachakra' ? kalachakra(seed) : rasiDasha(event, division, choice);
  const rows = source.rows.slice();
  const first = rows[0];
  const total = rows[rows.length - 1].last - first.first;
  // Wrap the elapsed part around to the end, just as in the planetary schedules.
  if (first.first < 0) rows.push({ ...first, first: first.first + total, last: first.last + total });
  return {
    total,
    rows,
    children: source.children,
    reference: (p) => p.lord,
    label: (p) => signs[p.lord],
    help:
      choice === 'Kalachakra'
        ? 'One nine-sign sequence, using the selected starting point.'
        : 'One schedule using the event chart, ' + division + ' and automatic strength choices.',
  };
}

export type ScaledPeriod = Segment & { from: number; to: number; origin: number; name: string };
export function compress(event: Sky, system: string, seed: number, start: number, duration: number) {
  if (!Number.isFinite(start) || !Number.isFinite(duration) || duration <= 0)
    throw new RangeError('Choose a positive interval');
  const { rows, children, label, reference, total, help } = sequence(event, system, seed);
  const end = start + duration;
  const at = (n: number) => (n <= 0 ? start : n >= total ? end : start + duration * (n / total));
  function scale(items: Segment[], depth: number) {
    // Preserve the unclipped parent for the next subdivision. Its elapsed
    // fraction still counts, even when the displayed period starts at zero.
    return items.flatMap((p) => {
      const from = at(p.first),
        to = at(p.last);
      return from < to ? [{ ...p, from, to, origin: reference(p, depth), name: label(p, depth) }] : [];
    });
  }
  const major = scale(rows, 0);
  const inside = (parent: ScaledPeriod, depth: number) => scale(children(parent, depth), depth + 1);
  function running(t: number) {
    const path: ScaledPeriod[] = [];
    let table = major;
    for (let i = 0; i < levels.length; i++) {
      const p = table.find((item) => item.from <= t && t < item.to);
      if (!p) break;
      path.push(p);
      if (i < levels.length - 1) table = inside(p, i);
    }
    return path;
  }
  return { major, inside, running, help };
}
