import { natural } from '../relationships';
import { lords, planets } from '../sky';
import { house, exalted, signOf, angular } from '../placements';
import { divide } from '../varga';
import { classical, define, from, good, tough, trines, type Definition, type Chart, names } from './context';

const solar = define('Solar', 'Brihat Parashara Hora Shastra 38');
const lunar = define('Lunar', 'Brihat Parashara Hora Shastra 37');
const yoga = define('Classical', 'Brihat Parashara Hora Shastra 36');
const planetSide = (c: Chart, i: number, n: number) => c.at(from(c.h[i], n), [2, 3, 4, 5, 6]);
const flanks = (c: Chart, pool: number[]) =>
  c.at(2, pool).length && c.at(12, pool).length ? [...c.at(2, pool), ...c.at(12, pool)] : false;

export const named: Definition[] = [
  solar(
    'Veshi',
    'Mars, Mercury, Jupiter, Venus or Saturn stands second from the Sun.',
    (c) => planetSide(c, 0, 2).length > 0 && [0, ...planetSide(c, 0, 2)],
    'A clear sense of purpose may support candid speech.',
    'An emphasis on stating a position can make listening harder.',
  ),
  solar(
    'Voshi',
    'Mars, Mercury, Jupiter, Venus or Saturn stands twelfth from the Sun.',
    (c) => planetSide(c, 0, 12).length > 0 && [0, ...planetSide(c, 0, 12)],
    'Preparation behind the scenes can support generous action.',
    'Quiet contributions can become invisible work.',
  ),
  lunar(
    'Durudhara',
    'Planets from Mars through Saturn occupy both neighbouring signs of the Moon.',
    (c) =>
      planetSide(c, 1, 2).length > 0 &&
      planetSide(c, 1, 12).length > 0 && [1, ...planetSide(c, 1, 2), ...planetSide(c, 1, 12)],
    'Several sources of support can make daily routines steadier.',
    'Juggling competing requests may leave little time for personal needs.',
  ),
  lunar(
    'Vasumati',
    'Mercury, Jupiter and Venus all occupy the growth houses 3, 6, 10 or 11 counted from the Moon.',
    (c) => good.every((i) => [3, 6, 10, 11].includes(house(c.s[i], c.s[1]))) && [1, ...good],
    'Long-term practice and connections may help a skill grow.',
    'Gradual progress can be easy to undervalue.',
  ),
  yoga(
    'Shubha',
    'A benefic occupies the rising sign.',
    (c) => c.at(1, good).length > 0 && c.at(1, good),
    'An approachable manner can make introductions easier.',
    'Keeping an agreeable tone may delay an important disagreement.',
  ),
  yoga(
    'Ashubha',
    'A malefic occupies the rising sign.',
    (c) => c.at(1, tough).length > 0 && c.at(1, tough),
    'Directness can make boundaries easier to establish.',
    'A strong first impression may be mistaken for a final judgment.',
  ),
  yoga(
    'Shubha Kartari',
    'Benefics flank Lagna in H2 and H12.',
    (c) => flanks(c, good),
    'Resourcefulness and quiet support can reinforce confidence.',
    'Being sheltered from disagreement can hide important feedback.',
  ),
  yoga(
    'Papa Kartari',
    'Malefics flank Lagna in H2 and H12.',
    (c) => flanks(c, tough),
    'Clear limits may encourage careful prioritization.',
    'Feeling boxed in can narrow the range of choices considered.',
  ),
  yoga(
    'Parvata',
    'A benefic is angular, and H7 and H8 are empty or contain only benefics among the seven.',
    (c) =>
      good.some(c.angle) &&
      [7, 8].every((n) => c.at(n).every((i) => good.includes(i))) &&
      good.filter((i) => c.angle(i) || [7, 8].includes(c.h[i])),
    'People may seek out a steady and helpful presence.',
    'Supporting others can quietly become a full-time commitment.',
  ),
  yoga(
    'Kahala',
    'The H4 lord is angular from Jupiter with a strong Lagna lord, or strong in conjunction with a distinct H10 lord.',
    (c) => {
      const a = c.ruler(1),
        d = c.ruler(4),
        t = c.ruler(10);
      return d !== 4 && angular(c.s[d], c.s[4]) && c.strong(a)
        ? [d, 4, a]
        : c.strong(d) && d !== t && c.together(d, t) && [d, t];
    },
    'Resolve may help turn a private plan into public action.',
    'A decisive response may arrive before the facts are clear.',
  ),
  yoga(
    'Chamara',
    'An exalted angular Lagna lord receives Jupiter’s aspect, or two benefics share H1, H7, H9 or H10.',
    (c) => {
      const i = c.ruler(1);
      if (c.s[i] === exalted[i] && c.angle(i) && c.sees(4, i)) return [i, 4];
      const n = [1, 7, 9, 10].find((n) => c.at(n, good).length >= 2);
      return n !== undefined && c.at(n, good);
    },
    'A combination of learning and poise can support teaching.',
    'Recognition may create pressure to have every answer.',
  ),
  yoga(
    'Shankha',
    'A strong Lagna lord accompanies mutually angular, distinct H5 and H6 lords. Alternatively the H1 and H10 lords occupy movable signs with a strong H9 lord.',
    (c) => {
      const [a, b, d, e, f] = [1, 5, 6, 9, 10].map(c.ruler);
      return c.strong(a) && b !== d && angular(c.s[b], c.s[d])
        ? [a, b, d]
        : c.strong(e) && c.s[a] % 3 === 0 && c.s[f] % 3 === 0 && [a, e, f];
    },
    'Learning may translate into sustained practical service.',
    'Rigid standards can turn a useful routine into an obligation.',
  ),
  yoga(
    'Bheri',
    'A strong ninth lord accompanies Venus, Jupiter and the Lagna lord in angles, or all seven occupy H1, H2, H7 and H12 with each house filled.',
    (c) => {
      const nine = c.ruler(9),
        ids = [5, 4, c.ruler(1)];
      return c.strong(nine) && (ids.every(c.angle) ? [nine, ...ids] : c.pattern([1, 2, 7, 12]) && classical);
    },
    'A broad network can help a large undertaking find support.',
    'Making a project visible can become more pressing than maintaining it.',
  ),
  yoga(
    'Mridanga',
    'The Lagna lord is in its own or exaltation sign. Each other classical planet occupies an angle, trine, own sign or exaltation sign.',
    (c) => c.strong(c.ruler(1)) && classical.every((i) => c.strong(i) || c.apex(i)) && classical,
    'Several well-placed abilities can support a demanding role.',
    'Expectations of consistent excellence may limit experimentation.',
  ),
  yoga(
    'Srinatha',
    'The H7 lord is exalted in H10. The distinct ninth and tenth lords share a sign.',
    (c) => {
      const [a, b, d] = [7, 9, 10].map(c.ruler);
      return c.h[a] === 10 && c.s[a] === exalted[a] && b !== d && c.together(b, d) && [a, b, d];
    },
    'A partnership can bring purpose into public work.',
    'Personal agreements can be tested by professional visibility.',
  ),
  yoga(
    'Sharada',
    'H10 lord in H5, Mercury angular and Sun in Leo, or Mars in H11 with Jupiter or Mercury fifth or ninth from the Moon.',
    (c) => {
      const ten = c.ruler(10);
      const allies = [4, 3].filter((i) => [5, 9].includes(house(c.s[i], c.s[1])));
      return c.h[ten] === 5 && c.angle(3) && c.s[0] === 4
        ? [ten, 3, 0]
        : c.h[2] === 11 && allies.length > 0 && [1, 2, ...allies];
    },
    'Reasoning and expression may come together in a creative project.',
    'An elegant argument can appear stronger than the evidence behind it.',
  ),
  yoga(
    'Matsya',
    'Benefics occupy H1 and H9, malefics H4 and H8, and both groups meet in H5.',
    (c) =>
      [1, 5, 9].every((n) => c.at(n, good).length > 0) &&
      [4, 5, 8].every((n) => c.at(n, tough).length > 0) && [...good, ...tough],
    'Sensitivity to contrasting needs may support mediation.',
    'Trying to reconcile every position can be exhausting.',
  ),
  define('Classical', 'Brihat Parashara Hora Shastra · Kurma, mitrocca variant')(
    'Kurma',
    'Benefics cover H5–H7 with own, exalted or friendly signs here or in natal D9. Sun, Mars and Saturn cover H1, H3 and H11 in friendly or exaltation signs.',
    (c) => {
      const friendly = (i: number, s: number) => natural(i, lords[s]) === 1 || s === exalted[i];
      const supported = (i: number, s: number) => lords[s] === i || friendly(i, s);
      return (
        [5, 6, 7].every((n) => c.at(n, good).length > 0) &&
        [1, 3, 11].every((n) => c.at(n, tough).length > 0) &&
        tough.every((i) => friendly(i, c.s[i])) &&
        good.every((i) => {
          const nav = signOf(divide(c.natal.longitudes[i], 'D9'));
          return supported(i, c.s[i]) || supported(i, nav);
        }) && [...good, ...tough]
      );
    },
    'A firm base can allow steady cooperation under pressure.',
    'Caution can harden into reluctance to take a necessary risk.',
  ),
  yoga(
    'Khadga',
    'Lords of H2 and H9 exchange houses while the Lagna lord occupies an angle or trine.',
    (c) => c.h[c.ruler(2)] === 9 && c.h[c.ruler(9)] === 2 && c.apex(c.ruler(1)) && [2, 9, 1].map(c.ruler),
    'Study and a practical use of resources can inform each other.',
    'Convictions about value may become difficult to question.',
  ),
  yoga(
    'Kusuma',
    'A fixed Lagna, angular Venus, Moon in a trine with a benefic, and Saturn in H10.',
    (c) =>
      c.asc % 3 === 1 &&
      c.angle(5) &&
      trines.includes(c.h[1]) &&
      c.at(c.h[1], good).length > 0 &&
      c.h[6] === 10 && [5, 1, 6, ...c.at(c.h[1], good)],
    'Reliability and tact may work well together in a public role.',
    'Keeping a polished exterior may leave little room to ask for help.',
  ),
  yoga(
    'Kalanidhi',
    'Jupiter occupies H2 or H5 in a sign of Mercury or Venus, or receives a conjunction or full aspect from each of them.',
    (c) =>
      [2, 5].includes(c.h[4]) &&
      ([3, 5].includes(lords[c.s[4]]) ? [4, lords[c.s[4]]] : c.link(3, 4) && c.link(5, 4) && [4, 3, 5]),
    'Learning and artistic practice may reinforce each other.',
    'Refining a skill can delay sharing the work.',
  ),
  yoga(
    'Kalpadruma · Parijata',
    'The Lagna lord, its dispositor, the next dispositor and the natal Navamsha lord of that last planet are each angular, trinal or exalted.',
    (c) => {
      const a = c.ruler(1),
        b = lords[c.s[a]],
        d = lords[c.s[b]],
        e = lords[signOf(divide(c.natal.longitudes[d], 'D9'))];
      const ids = [a, b, d, e];
      return ids.every((i) => c.apex(i) || c.s[i] === exalted[i]) && ids;
    },
    'Several layers of support can turn a personal idea into a lasting project.',
    'Depending on a long chain of help can slow a decision.',
  ),
  yoga(
    'Lagnadhi',
    'Benefics occupy H7 and H8 without conjunction or full aspect from Sun, Mars or Saturn.',
    (c) =>
      [7, 8].every((n) => c.at(n, good).length > 0 && !c.influence(n, tough).length) && [
        ...c.at(7, good),
        ...c.at(8, good),
      ],
    'Calm discussion may help partners handle uncertainty.',
    'Assuming cooperation can leave practical risks unspoken.',
  ),
];
for (const [name, h, offsets, benefit, challenge] of [
  [
    'Hari',
    2,
    [2, 12, 8],
    'Thoughtful stewardship can protect shared resources.',
    'Caution with resources can become excessive control.',
  ],
  [
    'Hara',
    7,
    [4, 9, 8],
    'Trust may deepen through shared learning and change.',
    'Expecting a partner to share every belief can be restrictive.',
  ],
  [
    'Brahma',
    1,
    [4, 10, 11],
    'A supportive community can sustain ambitious work.',
    'Many advisers may make it hard to hear a personal preference.',
  ],
] as const)
  named.push(
    yoga(
      name,
      'Benefics cover signs ' + offsets.join(', ') + ' from the lord of H' + h + '.',
      (c) => offsets.every((n) => c.at(from(c.h[c.ruler(h)], n), good).length > 0) && [c.ruler(h), ...good],
      benefit,
      challenge,
    ),
  );

const wealth = define('Dhana', 'Brihat Parashara Hora Shastra 41');
const qualities = [
  'independent leadership',
  'attentive care',
  'applied effort',
  'communication',
  'guidance',
  'negotiation',
  'patient organization',
];
for (const [origin, sets] of [
  [5, [[6, 1, 4], [6], [5], [1, 2, 4], [3], [2], [0, 1]]],
  [
    1,
    [
      [2, 4],
      [3, 4],
      [3, 5, 6],
      [6, 4],
      [3, 2],
      [6, 3],
      [2, 4],
    ],
  ],
] as const) {
  sets.forEach((companions, i) => {
    const also = [...companions];
    const label = origin === 1 ? 'Lagna' : 'H5';
    named.push(
      wealth(
        'Dhana · ' + planets[i] + ' in ' + label,
        planets[i] +
          ' rules and occupies ' +
          label +
          '. ' +
          names(also) +
          (origin === 5 ? ' in H11.' : ' each join or fully aspect the ruler.'),
        (c) =>
          c.ruler(origin) === i &&
          c.h[i] === origin &&
          also.every((j) => (origin === 5 ? c.h[j] === 11 : c.link(j, i))) && [i, ...also],
        origin === 1
          ? 'Personal initiative may draw on ' + qualities[i] + ' to organize resources.'
          : 'Creative work may reach a wider circle through ' + qualities[i] + '.',
        origin === 1
          ? 'Relying entirely on ' + qualities[i] + ' can obscure where help is needed.'
          : 'Pressure to turn ' + qualities[i] + ' into visible gains can limit experimentation.',
      ),
    );
  });
}
