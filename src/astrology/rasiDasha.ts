import { signOf } from './analysis';
import { signs } from './chart';
import { mapping, project } from './customVarga';
import type { Segment } from './dashas';
import type { Division } from './divisions';
import { karakas, signAspects } from './indicators';
import { foot, parity, strengths, wrap, type Overrides } from './rasiStrength';
import { norm, planets, type Sky } from './sky';
import { jaimini } from './graha';
import { points, varnada } from './points';
import { arudhas } from './indicators';
import type { SignSystem } from './signSystems';
export { type SignSystem, systems } from './signSystems';
export type Choices = Overrides & {
  exception?: 'Regular' | 'Saturn' | 'Ketu';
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
  const division = system === 'Rudramsa Mandooka' ? 'D11' : id;
  const mapped = project(s, mapping(division));
  const d = system === 'Lagnaamsaka' ? s : mapped,
    lagna = signOf(d.asc);
  const power = strengths(d, options),
    { p, rulers, length, axis, stronger } = power;
  const natal = d === s || division === 'D1' ? power : strengths(s, options.natal);
  const anchor = wrap(signOf(s.asc) + Number(id.slice(1)) - 1);
  const narayana = id === 'D1' ? lagna : p[natal.rulers[anchor]];
  const sree = mapping(id)(norm(s.asc + s.longitudes[1] * 27));
  const sc = system === 'Sudarsana Chakra',
    chara = system.startsWith('Chara ·');
  const paryaaya = system.endsWith('Paryaaya');
  const nth = wrap(lagna + Number(division.slice(1)) - 1);
  const followsNarayana = ['Narayana', 'Lagnaamsaka', 'Padanaathaamsa'].includes(system);
  let note = '';
  let hora: number | undefined;
  function initial() {
    switch (system) {
      case 'Narayana':
        return axis(narayana);
      case 'Lagnaamsaka': {
        const source = signOf(mapped.asc);
        note = division + ' Lagna in ' + signs[source] + '. Narayana periods use D1 placements.';
        return source;
      }
      case 'Padanaathaamsa': {
        const al = arudhas(s)[0].index;
        const via = al === 7 ? stronger(p[2], p[8]) : al === 10 ? stronger(p[6], p[7]) : p[rulers[al]];
        note =
          'D1 Arudha Lagna in ' +
          signs[al] +
          '. Compare the axis of its lord in ' +
          division +
          ' from ' +
          signs[via] +
          '.';
        return axis(via);
      }
      case 'Chara Paryaaya':
      case 'Sthira Paryaaya':
      case 'Ubhaya Paryaaya': {
        const rule = ['Ubhaya', 'Sthira', 'Chara'][nth % 3];
        note =
          division +
          ' reference in ' +
          signs[nth] +
          '. Its modality suggests ' +
          rule +
          ' Paryaaya. You can compare all three orders.';
        if (system === 'Sthira Paryaaya') return axis(nth);
        const group = system === 'Chara Paryaaya' ? [0, 4, 8] : [0, 3, 6, 9];
        return group.map((k) => wrap(nth + k)).reduce(stronger);
      }
      case 'Atmakaraka Kendradi':
        return axis(p[karakas(s, true)[0].i]);
      case 'Sudasa':
        return signOf(sree);
      case 'Drig':
        return wrap(lagna + 8);
      case 'Trikona':
        return [lagna, wrap(lagna + 4), wrap(lagna + 8)].reduce(stronger);
      case 'Shoola':
        return axis(wrap(lagna + (options.house ?? 1) - 1));
      case 'Niryaana Shoola':
        return axis(wrap(lagna + 1));
      case 'Sudarsana Chakra':
        return options.reference === undefined ? lagna : p[options.reference];
      case 'Sthira':
      case 'Brahma': {
        const role = jaimini(d, false, power).brahma;
        const x = p[role];
        note =
          'Brahma is ' +
          planets[role] +
          ' in ' +
          signs[x] +
          '. ' +
          (system === 'Sthira'
            ? 'Each sign lasts 7, 8 or 9 years by modality.'
            : 'Six years per sign. Even signs start opposite Brahma.');
        return system === 'Brahma' && parity(x) < 0 ? wrap(x + 6) : x;
      }
      case 'Rudramsa Mandooka':
        note =
          'D11 only. Jump by two signs from the stronger end of the eleventh-house axis, then repeat from the adjacent sign.';
        return axis(nth);
      case 'Navamsa':
        note = 'Nine years per sign. Start at Lagna for odd signs and its facing sign for even signs.';
        return parity(lagna) > 0 ? lagna : wrap(lagna + [7, 5, 6][lagna % 3]);
      case 'Varnada': {
        const rising = points(s)['Hora Lagna'];
        const h = rising ?? points(s, '06:00 mean solar')['Hora Lagna'];
        const clock = rising === undefined ? '06:00 mean solar fallback' : 'sunrise';
        hora = signOf(mapping(division)(h));
        note =
          'Compare Lagna and Hora Lagna (' +
          signs[hora] +
          ', ' +
          clock +
          '). Count inclusively to each house’s Varnada.';
        return stronger(lagna, hora);
      }
      default:
        return chara ? lagna : axis(lagna);
    }
  }
  const seed = initial();
  const start = system === 'Drig' || sc ? seed : (options.start ?? seed);
  let direction = parity(start),
    steps = sequence;
  if (paryaaya) {
    direction = foot(start);
    const size = system === 'Chara Paryaaya' ? 3 : system === 'Sthira Paryaaya' ? 2 : 4;
    steps = sequence.map((k) => Math.floor(k / size) + ((k % size) * 12) / size);
  }
  if (system === 'Varnada' || system === 'Navamsa') direction = parity(lagna);
  if (system === 'Rudramsa Mandooka') steps = [0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11];
  if (chara || followsNarayana) direction = foot(start + 8);
  const rule = options.exception ?? (p[6] === start ? 'Saturn' : p[8] === start ? 'Ketu' : 'Regular');
  if (followsNarayana) {
    if (rule === 'Saturn') direction = 1;
    else {
      if (rule === 'Ketu') direction *= -1;
      if (start % 3 === 1) steps = sequence.map((k) => wrap(5 * k));
      if (start % 3 === 2) steps = trines;
    }
  }
  if (system.includes('Kendradi') || system === 'Sudasa') {
    steps = kendras;
    if (rule === 'Saturn') direction = 1;
    else if (rule === 'Ketu') direction *= -1;
  }
  if (sc) direction = 1;
  else if (options.direction) direction = options.direction;
  const order =
    system === 'Drig' ? drig(lagna, options.reverseDual) : steps.map((k) => wrap(start + direction * k));
  function years(x: number) {
    if (sc) return 1;
    const fixed = 7 + (x % 3);
    if (system === 'Sthira' || system === 'Rudramsa Mandooka' || system.includes('Shoola')) return fixed;
    if (system === 'Brahma') return 6;
    if (system === 'Navamsa') return 9;
    if (system === 'Varnada' && hora !== undefined) {
      const v = varnada(x, wrap(hora + x - lagna));
      return 1 + wrap((v - x) * parity(x));
    }
    const n = length(x, rulers[x], system !== 'Chara · K.N. Rao');
    return system === 'Yogardha' ? (n + fixed) / 2 : n;
  }
  const rows: Segment[] = [];
  let first = system === 'Sudasa' ? (-years(start) * (sree % 30)) / 30 : 0;
  const cycles = followsNarayana || paryaaya ? 2 : sc ? 10 : 1;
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
    if (
      followsNarayana ||
      paryaaya ||
      system.includes('Kendradi') ||
      system === 'Sudasa' ||
      system === 'Drig'
    ) {
      from = p[rulers[axis(x)]];
      dir = parity(from);
    } else if (chara) {
      dir = foot(x + 8);
      from = wrap(x + dir);
    } else if (sc) dir = 1;
    else if (system === 'Varnada') dir = direction;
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
  return { rows, children, power, natal, start, direction, order, anchor, note, rule };
}
