import { dignity, signOf } from './analysis';
import { signs } from './chart';
import { cycleFrom, periods, schedule, schemes, type Scheme, type Segment } from './dashas';
import { karakas } from './indicators';
import { parity, strengths, wrap } from './rasiStrength';
import { cycle, lords, norm, planets, type Sky } from './sky';
import { years } from './timing';

export const planetarySystems = [
  ...Object.keys(schemes),
  'Tithi Ashtottari',
  'Tithi Yogini',
  'Tara',
  'Moola',
  'Atmakaraka Kendradi Graha',
  'Rasi-Bhukta Vimshottari',
];
export const moolaSeeds = ['Lagna', 'Lagna or Moon', 'Lagna, Moon or Sun'];
const weight = (i: number) => years[cycle.indexOf(i)];
export function tithiStart(angle: number) {
  const t = norm(angle) / 12;
  const day = Math.floor(t),
    lord = day === 29 ? 7 : (day % 15) % 8;
  return { lord, used: t - day, number: day + 1 };
}
export function moolaYears(i: number, sign: number) {
  const roots = [4, 1, 0, 5, 8, 6, 10, 10, 7];
  const state = dignity(i, sign);
  const adjustment = state === 'Exalted' ? 1 : state === 'Debilitated' ? -1 : 0;
  const distance = wrap(roots[i] - sign);
  if (!distance) return weight(i);
  return Math.abs(weight(i) - distance + adjustment) || weight(i);
}
function grouped(s: Sky, name: string, from: string) {
  const ak = name === 'Atmakaraka Kendradi Graha',
    moola = name === 'Moola';
  const { p, stronger, length } = strengths(s);
  const asc = signOf(s.asc);
  const ref = ak
    ? p[karakas(s, true)[0].i]
    : moola
      ? [asc, p[1], p[0]].slice(0, moolaSeeds.indexOf(from) + 1).reduce(stronger)
      : asc;
  const dir = p[6] === ref ? 1 : p[8] === ref ? -1 : parity(ref);
  const arc = (i: number) => (i >= 7 ? 30 - (s.longitudes[i] % 30) : s.longitudes[i] % 30);
  const order = planets
    .map((_, i) => i)
    .sort((a, b) => {
      const group = (i: number) => wrap(dir * (p[i] - ref)) % 3;
      const diff = group(a) - group(b);
      if (diff) return diff;
      if (p[a] === p[b]) return arc(b) - arc(a);
      const win = stronger(p[a], p[b]);
      return win !== stronger(p[b], p[a]) ? p[a] - p[b] : win === p[a] ? -1 : 1;
    });
  const weights = order.map((i) => {
    if (moola) return moolaYears(i, p[i]);
    if (!ak) return weight(i);
    const owns = i === 7 ? [10] : i === 8 ? [7] : lords.flatMap((v, j) => (v === i ? [j] : []));
    return Math.max(...owns.map((x) => length(x, i, false)));
  });
  const help =
    'Group planets by house from ' +
    signs[ref] +
    ', starting with angles. ' +
    (ak
      ? 'Eight Karakas. Use the longer Chara count for dual rulers.'
      : moola
        ? 'Subtract the distance to the root sign and adjust for dignity. A second pass gives each planet its remaining years.'
        : 'Vimshottari lengths. The opening planet’s progress in its star sets the elapsed fraction.');
  const scheme = { order, weights, help, start: 0 };
  if (!moola) {
    const used = ak ? 0 : ((s.longitudes[order[0]] * 27) / 360) % 1;
    return { ...cycleFrom(scheme, 0, used), scheme };
  }
  const rows: Segment[] = [];
  let at = 0;
  for (const second of [false, true])
    for (const [index, lord] of order.entries()) {
      const n = second ? weight(lord) - weights[index] : weights[index];
      if (n <= 0) continue;
      rows.push({ index, lord, first: at, last: at + n });
      at += n;
    }
  return { rows, total: at, scheme };
}
function signChildren(s: Sky, parent: Segment, depth: number) {
  const start = depth === 0 ? signOf(s.longitudes[parent.lord]) : parent.lord;
  const width = (parent.last - parent.first) / 12;
  return signs.map((_, i) => {
    const sign = wrap(start + i);
    return {
      lord: sign,
      index: sign,
      first: parent.first + i * width,
      last: i === 11 ? parent.last : parent.first + (i + 1) * width,
    };
  });
}
export function planetaryPeriods(s: Sky, name: string, angle: number, third = false, from = moolaSeeds[0]) {
  const rb = name === 'Rasi-Bhukta Vimshottari';
  function sequence(): { scheme: Scheme; rows: Segment[]; total: number } {
    if (name.startsWith('Tithi ')) {
      const t = tithiStart(s.longitudes[1] - s.longitudes[0]);
      const scheme = schemes[name.slice(6)];
      return {
        ...cycleFrom(scheme, scheme.order.indexOf(t.lord), t.used, third),
        scheme: {
          ...scheme,
          help:
            'Tithi ' +
            t.number +
            ' starts with ' +
            planets[t.lord] +
            '. Uses the Kalachakra lunar-day lord and the remaining 12° arc.',
        },
      };
    }
    if (rb)
      return {
        ...schedule('Vimshottari', angle, third),
        scheme: {
          ...schemes.Vimshottari,
          help: 'Vimshottari major periods. Twelve equal sign periods start from the natal lord’s sign. Deeper levels repeat from the parent sign.',
        },
      };
    if (schemes[name]) return { ...schedule(name, angle, third), scheme: schemes[name] };
    return grouped(s, name, from);
  }
  const { scheme, total, rows } = sequence();
  const isSign = (depth: number) => rb && depth > 0;
  return {
    total,
    rows,
    help: scheme.help,
    children: (parent: Segment, depth: number) =>
      rb ? signChildren(s, parent, depth) : periods(scheme, parent),
    label: (item: Segment, depth: number) => (isSign(depth) ? signs : planets)[item.lord],
    reference: (item: Segment, depth: number) =>
      isSign(depth) ? item.lord : signOf(s.longitudes[item.lord]),
  };
}
