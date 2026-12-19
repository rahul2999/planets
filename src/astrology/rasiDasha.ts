import { signOf } from './analysis';
import { signs } from './chart';
import { mapping, project } from './customVarga';
import type { Segment } from './dashas';
import type { Division } from './divisions';
import { karakas, signAspects } from './indicators';
import { foot, parity, strengths, wrap, type Overrides } from './rasiStrength';
import { norm, type Sky } from './sky';
export const systems = [
  'Narayana',
  'Chara · Parasara',
  'Chara · K.N. Rao',
  'Lagna Kendradi',
  'Atmakaraka Kendradi',
  'Sudasa',
  'Drig',
  'Trikona',
  'Yogardha',
  'Shoola',
  'Niryaana Shoola',
  'Sudarsana Chakra',
] as const;
export type SignSystem = (typeof systems)[number];
export type Choices = Overrides & {
  start?: number;
  direction?: number;
  house?: number;
  natal?: Overrides;
  reference?: number;
  reverseDual?: boolean;
};
const sequence = Array.from({ length: 12 }, (_, k) => k);
const kendras = [0, 3, 6, 9, 1, 4, 7, 10, 2, 5, 8, 11];
const trines = [0, 4, 8, 9, 1, 5, 6, 10, 2, 3, 7, 11];
export function drig(asc: number, reverseDual = false) {
  return (reverseDual && asc % 3 === 2 ? [8, 7, 6] : [8, 9, 10]).flatMap((offset) => {
    const x = wrap(asc + offset);
    return sequence
      .map((k) => wrap(x + k * foot(x)))
      .filter((j) => j === x || signAspects(x).includes(signs[j]));
  });
}
export function rasiDasha(s: Sky, id: Division, system: SignSystem, options: Choices = {}) {
  const d = project(s, mapping(id)),
    lagna = signOf(d.asc);
  const power = strengths(d, options),
    { p, rulers, length, axis, stronger } = power;
  const natal = id === 'D1' ? power : strengths(s, options.natal);
  const anchor = wrap(signOf(s.asc) + Number(id.slice(1)) - 1);
  const narayana = id === 'D1' ? lagna : p[natal.rulers[anchor]];
  const sree = mapping(id)(norm(s.asc + s.longitudes[1] * 27));
  const sc = system === 'Sudarsana Chakra',
    chara = system.startsWith('Chara');
  const seed =
    system === 'Narayana'
      ? axis(narayana)
      : system === 'Atmakaraka Kendradi'
        ? axis(p[karakas(s, true)[0].i])
        : system === 'Sudasa'
          ? signOf(sree)
          : system === 'Drig'
            ? wrap(lagna + 8)
            : system === 'Trikona'
              ? [lagna, wrap(lagna + 4), wrap(lagna + 8)].reduce(stronger)
              : system === 'Shoola'
                ? axis(wrap(lagna + (options.house ?? 1) - 1))
                : system === 'Niryaana Shoola'
                  ? axis(wrap(lagna + 1))
                  : sc
                    ? options.reference === undefined
                      ? lagna
                      : p[options.reference]
                    : chara
                      ? lagna
                      : axis(lagna);
  const start = system === 'Drig' || sc ? seed : (options.start ?? seed);
  let direction = parity(start),
    steps = sequence;
  if (chara || system === 'Narayana') direction = foot(start + 8);
  if (system === 'Narayana') {
    if (p[6] === start) direction = 1;
    else {
      if (p[8] === start) direction *= -1;
      if (start % 3 === 1) steps = sequence.map((k) => wrap(5 * k));
      if (start % 3 === 2) steps = trines;
    }
  }
  if (system.includes('Kendradi') || system === 'Sudasa') {
    steps = kendras;
    if (p[6] === start) direction = 1;
    else if (p[8] === start) direction *= -1;
  }
  if (sc) direction = 1;
  else if (options.direction) direction = options.direction;
  const order =
    system === 'Drig' ? drig(lagna, options.reverseDual) : steps.map((k) => wrap(start + direction * k));
  function years(x: number) {
    if (sc) return 1;
    const fixed = 7 + (x % 3);
    if (system.includes('Shoola')) return fixed;
    const n = length(x, rulers[x], system !== 'Chara · K.N. Rao');
    return system === 'Yogardha' ? (n + fixed) / 2 : n;
  }
  const rows: Segment[] = [];
  let first = system === 'Sudasa' ? (-years(start) * (sree % 30)) / 30 : 0;
  const cycles = system === 'Narayana' ? 2 : sc ? 10 : 1;
  for (let k = 0; k < cycles; k++) {
    for (const lord of order) {
      const n = k === 1 && !sc ? 12 - years(lord) : years(lord);
      if (n <= 0) continue;
      const last = first + n;
      rows.push({ first, last, lord, index: lord });
      first = last;
    }
  }
  function children(parent: Segment) {
    const x = parent.lord;
    let from = x,
      dir = parity(x);
    if (system === 'Narayana' || system.includes('Kendradi') || system === 'Sudasa' || system === 'Drig') {
      from = p[rulers[axis(x)]];
      dir = parity(from);
    } else if (chara) {
      dir = foot(x + 8);
      from = wrap(x + dir);
    } else if (sc) dir = 1;
    const size = (parent.last - parent.first) / 12;
    return sequence.map((k) => {
      const lord = wrap(from + dir * k);
      return {
        first: parent.first + k * size,
        last: k === 11 ? parent.last : parent.first + (k + 1) * size,
        lord,
        index: lord,
      };
    });
  }
  return { rows, children, power, natal, start, direction, order, anchor };
}
