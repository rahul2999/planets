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
    side.every((a) => a > 0) || side.every((a) => a < 0),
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
