import { signs } from './chart';
import { difference, lords, planets, type Sky } from './sky';
import { divide } from './varga';

const exalted = [0, 1, 9, 5, 3, 11, 6];
const exaltation = [10, 33, 298, 165, 95, 357, 200];
export const signOf = (angle: number) => Math.floor(angle / 30);
export const house = (sign: number, origin: number) => ((sign + 12 - origin) % 12) + 1;
export const relative = (data: Sky) => data.longitudes.map(signOf);
const angular = (sign: number, origin: number) => (sign - origin) % 3 === 0;

export function dignity(i: number, sign: number) {
  if (i >= 7) return '';
  if (sign === exalted[i]) return 'Exalted';
  if (sign === (exalted[i] + 6) % 12) return 'Debilitated';
  return lords[sign] === i ? 'Own sign' : '';
}

export function conditions(data: Sky) {
  const positions = relative(data);
  const lagna = signOf(data.asc);
  const houses = positions.map((s) => house(s, lagna));
  return data.longitudes.slice(0, 7).map((v, i) => {
    const sign = positions[i];
    const aspects = [7, ...(({ 2: [4, 8], 4: [5, 9], 6: [3, 10] } as Record<number, number[]>)[i] ?? [])].map(
      (n) => ((houses[i] + n - 2) % 12) + 1,
    );
    const conjunction = positions.flatMap((s, j) => (s === sign && j !== i ? [planets[j]] : []));
    const combustion = [0, 12, 17, data.speed[i] < 0 ? 12 : 14, 11, data.speed[i] < 0 ? 8 : 10, 15][i];
    return {
      name: planets[i],
      dignity: dignity(i, sign) || signs[sign] + ' · ' + planets[lords[sign]],
      aspects,
      conjunction,
      house: houses[i],
      combust: Math.abs(difference(v, data.longitudes[0])) < combustion,
      vargottama: sign === signOf(divide(v, 'D9')),
      uccha: 60 - Math.abs(difference(v, exaltation[i])) / 3,
      natural: ([7, 6, 2, 3, 5, 4, 1][i] * 60) / 7,
    };
  });
}

export function combinations(data: Sky) {
  const p = relative(data);
  const first = signOf(data.asc);
  const [sun, moon, mars, mercury, jupiter] = p;
  const matches: [string, boolean, string][] = [
    ['Gaja Kesari', angular(jupiter, moon), 'Jupiter is in the 1st, 4th, 7th or 10th sign from the Moon.'],
    ['Budha Aditya', sun === mercury, 'Mercury and the Sun occupy the same sign.'],
    ['Chandra Mangala', moon === mars, 'Mars and the Moon occupy the same sign.'],
    [
      'Dharma Karmadhipati',
      lords[(first + 8) % 12] !== lords[(first + 9) % 12] &&
        p[lords[(first + 8) % 12]] === p[lords[(first + 9) % 12]],
      'The lords of houses 9 and 10 occupy the same sign.',
    ],
    [
      'Manglik',
      [1, 2, 4, 7, 8, 12].includes(house(mars, first)),
      'Mars occupies house 1, 2, 4, 7, 8 or 12 from Lagna.',
    ],
    ['Guru Chandal', p.slice(7).includes(jupiter), 'Jupiter shares a sign with either node.'],
    [
      'Grahan combination',
      p.slice(7).some((node) => node === sun || node === moon),
      'A node shares a sign with the Sun or Moon. This rule does not establish a physical eclipse.',
    ],
    [
      'Shakata',
      [6, 8].includes(house(moon, jupiter)),
      'The Moon occupies the sixth or eighth sign from Jupiter.',
    ],
  ];
  ['Ruchaka', 'Bhadra', 'Hamsa', 'Malavya', 'Shasha'].forEach((name, j) => {
    const i = j + 2;
    matches.push([
      name,
      angular(p[i], first) && (lords[p[i]] === i || p[i] === exalted[i]),
      planets[i] + ' occupies its own or exaltation sign in an angular house.',
    ]);
  });
  const side = data.longitudes.slice(0, 7).map((v) => difference(v, data.longitudes[7]));
  matches.push([
    'Kala Sarpa',
    side.every((a) => a > 0 && a < 180) || side.every((a) => a < 0 && a > -180),
    'All seven classical bodies lie on one side of the line through the nodes.',
  ]);
  const exchanges = p.slice(0, 7).flatMap((sign, i) => {
    const other = lords[sign];
    return other > i && lords[p[other]] === i ? [planets[i] + ' and ' + planets[other]] : [];
  });
  matches.push([
    'Parivartana',
    !!exchanges.length,
    'Two sign lords occupy each other’s signs. ' + exchanges.join(', '),
  ]);
  const ruler = (h: number) => lords[(first + h - 1) % 12];
  const placement = (i: number) => house(p[i], first);
  const strong = (i: number) => lords[p[i]] === i || p[i] === exalted[i];
  const trika = [6, 8, 12];
  const relief = p.slice(0, 7).flatMap((sign, i) => {
    if (sign !== (exalted[i] + 6) % 12) return [];
    const dispositor = lords[sign];
    return [first, moon].some((origin) => angular(p[dispositor], origin)) ? [planets[i]] : [];
  });
  const benefic = [3, 4, 5];
  const neighbours = p.slice(2, 7).map((s) => house(s, moon));
  const solar = p.slice(2, 7).map((s) => house(s, sun));
  const links = (a: number, b: number) => ruler(a) !== ruler(b) && p[ruler(a)] === p[ruler(b)];
  const occupied = (h: number) =>
    p.flatMap((sign, i) => (house(sign, first) === h ? [planets[i]] : [])).join(', ') || 'empty';
  const h = (n: number) => 'H' + n + ' · ' + occupied(n);
  matches.push(
    [
      'Neecha Bhanga',
      !!relief.length,
      'A debilitated planet’s sign ruler is angular from Lagna or Moon. This is one cancellation test. ' +
        relief.join(', '),
    ],
    [
      'Viparita Raja',
      trika.some((n) => trika.includes(placement(ruler(n))) && placement(ruler(n)) !== n),
      'A lord of H6, H8 or H12 occupies another of those houses. ' + trika.map(h).join(' · '),
    ],
    [
      'Adhi',
      [6, 7, 8].every((n) => benefic.some((i) => house(p[i], moon) === n)),
      'Mercury, Jupiter and Venus cover the sixth through eighth signs from the Moon.',
    ],
    [
      'Amala',
      [first, moon].some(
        (origin) =>
          benefic.some((i) => house(p[i], origin) === 10) &&
          ![0, 2, 6, 7, 8].some((i) => house(p[i], origin) === 10),
      ),
      'The tenth from Lagna or Moon has Mercury, Jupiter or Venus without Sun, Mars, Saturn or nodes.',
    ],
    [
      'Saraswati',
      benefic.every((i) => [1, 2, 4, 5, 7, 9, 10].includes(placement(i))) && strong(4),
      'Mercury, Jupiter and Venus occupy angles, trines or the second house. Jupiter must be in its own or exaltation sign.',
    ],
    [
      'Lakshmi',
      strong(ruler(1)) && strong(ruler(9)) && [1, 4, 5, 7, 9, 10].includes(placement(ruler(9))),
      'Lagna and ninth lords occupy own or exaltation signs, with the ninth lord in an angle or trine.',
    ],
    [
      'Raja · angular and trinal lords',
      [1, 4, 7, 10].some((a) => [5, 9].some((b) => links(a, b))),
      'Distinct angular and fifth or ninth lords share a sign.',
    ],
    [
      'Dhana',
      [2, 11].some((a) => [5, 9].some((b) => links(a, b))),
      'A second or eleventh lord shares a sign with a distinct fifth or ninth lord.',
    ],
    ['Sunapha', neighbours.includes(2), 'A planet from Mars through Saturn is second from the Moon.'],
    ['Anapha', neighbours.includes(12), 'A planet from Mars through Saturn is twelfth from the Moon.'],
    [
      'Ubhayachari',
      solar.includes(2) && solar.includes(12),
      'Planets from Mars through Saturn occupy both sides of the Sun in neighbouring signs.',
    ],
    [
      'Pitru',
      p.slice(7).includes(sun) || p.slice(7).includes((first + 8) % 12),
      'Selected node rule · a node joins the Sun or occupies the ninth. ' +
        h(9) +
        '. This carries no judgment about family history.',
    ],
    [
      'Kemadruma',
      ![1, 2, 12].some((n) => neighbours.includes(n)) &&
        !p.slice(2, 7).some((s) => angular(s, first) || angular(s, moon)),
      'The Moon has no companions or adjacent planets from Mars through Saturn. An angular planet in that group from Lagna or Moon cancels this test.',
    ],
  );
  return matches;
}

// Positive contributions to the twelve relative signs. Each digit identifies
// a contributor in Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna order.
const contributors = [
  ['026', '026', '137', '0267', '34', '13457', '0256', '026', '02346', '012367', '0123467', '357'],
  ['134', '2', '0123567', '345', '2356', '01267', '01345', '034', '25', '0123457', '01234567', '4'],
  ['267', '2', '0137', '26', '03', '013457', '26', '256', '6', '02467', '01234567', '45'],
  ['23567', '12567', '35', '12567', '035', '01347', '26', '124567', '02356', '12367', '01234567', '034'],
  ['02347', '0123457', '046', '02347', '13567', '3567', '01247', '024', '01357', '023457', '0123457', '6'],
  ['157', '157', '123567', '1567', '1234567', '23', '', '014567', '1234567', '456', '01234567', '012'],
  ['07', '0', '1267', '07', '246', '1234567', '0', '03', '3', '0237', '01234567', '2345'],
];

export function bindus(data: Sky) {
  const sources = [...relative(data).slice(0, 7), signOf(data.asc)];
  return signs.map((sign, i) => {
    const points = contributors.map((row) =>
      sources.flatMap((origin, j) =>
        row[house(i, origin) - 1].includes(String(j)) ? [j === 7 ? 'Lagna' : planets[j]] : [],
      ),
    );
    return { sign, points, total: points.reduce((sum, a) => sum + a.length, 0) };
  });
}
