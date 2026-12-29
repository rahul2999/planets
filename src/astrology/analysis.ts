import { evaluateYogas } from './yogas/catalogue';
import { signs } from './chart';
import { difference, lords, planets, type Sky } from './sky';
import { divide } from './varga';

import {
  peakDegrees,
  combustionLimit,
  angular,
  relative,
  exalted,
  signOf,
  house,
  dignity,
} from './placements';
export { relative, signOf, house, dignity } from './placements';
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
    const combustion = combustionLimit(i, data.speed[i] < 0);
    return {
      name: planets[i],
      dignity: dignity(i, sign) || signs[sign] + ' · ' + planets[lords[sign]],
      aspects,
      conjunction,
      house: houses[i],
      combust: Math.abs(difference(v, data.longitudes[0])) < combustion,
      vargottama: sign === signOf(divide(v, 'D9')),
      uccha: 60 - Math.abs(difference(v, peakDegrees[i])) / 3,
      natural: ([7, 6, 2, 3, 5, 4, 1][i] * 60) / 7,
    };
  });
}

export type Combination = [name: string, matched: boolean, rule: string, participants?: number[]];

export function debilitationChecks(data: Sky) {
  const p = relative(data),
    asc = signOf(data.asc);
  return p.slice(0, 7).flatMap((sign, planet) => {
    if (sign !== (exalted[planet] + 6) % 12) return [];
    const checks = [sign, exalted[planet]].map((target) => {
      const lord = lords[target];
      return {
        target,
        lord,
        lagna: house(p[lord], asc),
        moon: house(p[lord], p[1]),
        qualifies: angular(p[lord], asc) || angular(p[lord], p[1]),
      };
    });
    return [{ planet, checks }];
  });
}
export function combinations(data: Sky, natal: Sky = data) {
  const p = relative(data);
  const first = signOf(data.asc);
  const [sun, moon, mars, mercury, jupiter] = p;
  const ruler = (h: number) => lords[(first + h - 1) % 12];
  const links = (a: number, b: number) => ruler(a) !== ruler(b) && p[ruler(a)] === p[ruler(b)];
  const matches: Combination[] = [
    [
      'Gaja Kesari',
      angular(jupiter, moon),
      'Jupiter is in the 1st, 4th, 7th or 10th sign from the Moon.',
      [1, 4],
    ],
    ['Budha Aditya', sun === mercury, 'Mercury and the Sun occupy the same sign.', [0, 3]],
    ['Chandra Mangala', moon === mars, 'Mars and the Moon occupy the same sign.', [1, 2]],
    [
      'Dharma Karmadhipati',
      links(9, 10),
      'Distinct lords of houses 9 and 10 occupy the same sign.',
      [ruler(9), ruler(10)],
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
      [i],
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
    return other > i && lords[p[other]] === i ? [[i, other]] : [];
  });
  matches.push([
    'Parivartana',
    !!exchanges.length,
    'Two sign lords occupy each other’s signs. ' +
      exchanges.map(([a, b]) => planets[a] + ' and ' + planets[b]).join(', '),
    exchanges.flat(),
  ]);
  const placement = (i: number) => house(p[i], first);
  const strong = (i: number) => lords[p[i]] === i || p[i] === exalted[i];
  const trika = [6, 8, 12];
  const relief = debilitationChecks(data).flatMap(({ planet, checks }) => {
    const rulers = checks.filter((check) => check.qualifies).map((check) => check.lord);
    return rulers.length ? [[planet, ...rulers]] : [];
  });
  const benefic = [3, 4, 5];
  const beside = (origin: number, distance: number) =>
    [2, 3, 4, 5, 6].filter((i) => house(p[i], origin) === distance);
  const beforeMoon = beside(moon, 12);
  const afterMoon = beside(moon, 2);
  const beforeSun = beside(sun, 12);
  const afterSun = beside(sun, 2);
  const linkedLords = (houses: number[]) =>
    houses.flatMap((a) => [5, 9].flatMap((b) => (links(a, b) ? [ruler(a), ruler(b)] : [])));
  const raja = linkedLords([1, 4, 7, 10]);
  const dhana = linkedLords([2, 11]);
  const viparita = trika
    .filter((n) => trika.includes(placement(ruler(n))) && placement(ruler(n)) !== n)
    .map(ruler);
  const amala = [first, moon].flatMap((origin) =>
    [0, 2, 6, 7, 8].some((i) => house(p[i], origin) === 10)
      ? []
      : benefic.filter((i) => house(p[i], origin) === 10),
  );
  const occupied = (h: number) =>
    p.flatMap((sign, i) => (house(sign, first) === h ? [planets[i]] : [])).join(', ') || 'empty';
  const h = (n: number) => 'H' + n + ' · ' + occupied(n);
  matches.push(
    [
      'Neecha Bhanga',
      !!relief.length,
      'For a debilitated planet, the ruler of its occupied sign or its exaltation sign is angular from Lagna or Moon. ' +
        relief
          .map(
            ([i, ...rulers]) => planets[i] + ' supported by ' + rulers.map((j) => planets[j]).join(' and '),
          )
          .join(' · '),
      relief.flat(),
    ],
    [
      'Viparita Raja',
      !!viparita.length,
      'A lord of H6, H8 or H12 occupies another of those houses. ' + trika.map(h).join(' · '),
      viparita,
    ],
    [
      'Adhi',
      [6, 7, 8].every((n) => benefic.some((i) => house(p[i], moon) === n)),
      'Mercury, Jupiter and Venus cover the sixth through eighth signs from the Moon.',
      [1, ...benefic],
    ],
    [
      'Amala',
      !!amala.length,
      'The tenth from Lagna or Moon has Mercury, Jupiter or Venus without Sun, Mars, Saturn or nodes.',
      amala,
    ],
    [
      'Saraswati',
      benefic.every((i) => [1, 2, 4, 5, 7, 9, 10].includes(placement(i))) && strong(4),
      'Mercury, Jupiter and Venus occupy angles, trines or the second house. Jupiter must be in its own or exaltation sign.',
      benefic,
    ],
    [
      'Lakshmi',
      strong(ruler(1)) && strong(ruler(9)) && [1, 4, 5, 7, 9, 10].includes(placement(ruler(9))),
      'Lagna and ninth lords occupy own or exaltation signs, with the ninth lord in an angle or trine.',
      [ruler(1), ruler(9)],
    ],
    [
      'Raja · angular and trinal lords',
      !!raja.length,
      'Distinct angular and fifth or ninth lords share a sign.',
      raja,
    ],
    [
      'Dhana',
      !!dhana.length,
      'A second or eleventh lord shares a sign with a distinct fifth or ninth lord.',
      dhana,
    ],
    [
      'Sunapha',
      !!afterMoon.length,
      'A planet from Mars through Saturn is second from the Moon.',
      [1, ...afterMoon],
    ],
    [
      'Anapha',
      !!beforeMoon.length,
      'A planet from Mars through Saturn is twelfth from the Moon.',
      [1, ...beforeMoon],
    ],
    [
      'Ubhayachari',
      !!afterSun.length && !!beforeSun.length,
      'Planets from Mars through Saturn occupy both sides of the Sun in neighbouring signs.',
      [0, ...beforeSun, ...afterSun],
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
      ![1, 2, 12].some((n) => beside(moon, n).length) &&
        !p.slice(2, 7).some((s) => angular(s, first) || angular(s, moon)),
      'The Moon has no companions or adjacent planets from Mars through Saturn. An angular planet in that group from Lagna or Moon cancels this test.',
    ],
  );
  for (const entry of matches) {
    if (entry[3]) entry[3] = entry[1] ? [...new Set(entry[3])] : [];
  }
  const projected = data !== natal;
  const base = projected ? matches.filter(([name]) => name !== 'Kala Sarpa') : matches;
  return [
    ...base,
    ...evaluateYogas(
      data,
      natal,
      conditions(natal).map((p) => p.combust),
    ),
  ];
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
