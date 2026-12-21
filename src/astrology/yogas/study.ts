import { karakas, arudhas } from '../indicators';
import { house, signOf, exalted } from '../placements';
import { lords } from '../sky';
import { moola } from '../strength';
import { divide } from '../varga';
import {
  angles,
  aspect,
  classical,
  define,
  good,
  tough,
  from,
  type Chart,
  type Check,
  type Definition,
} from './context';

const study = define('Classical', 'Vedic Astrology 11.6');
const roles = (c: Chart) => karakas(c.natal, true).map((v) => v.i);
const nav = (c: Chart, i: number) => signOf(divide(c.natal.longitudes[i], 'D9'));
const via = (c: Chart, h: number) => lords[nav(c, c.ruler(h))];
const exalt = (c: Chart, i: number) => c.s[i] === exalted[i];
const exchange = (c: Chart, a: number, b: number) => c.h[c.ruler(a)] === b && c.h[c.ruler(b)] === a;
const relative = (c: Chart, i: number, base: number) => house(c.s[i], c.s[base]);
const withGood = (c: Chart, i: number) => good.filter((j) => j !== i && c.together(i, j));
const allied = (c: Chart, i: number) => good.filter((j) => j !== i && c.sees(j, i));
const influences = (c: Chart, i: number, h: number) => aspect(i, house(h, c.h[i]));
const linked = (c: Chart, i: number, j: number) => i !== j && (c.together(i, j) || c.sees(i, j));

export const studyRules: Definition[] = [
  study(
    'Guru Mangala',
    'Jupiter and Mars share a sign or face each other across the zodiac.',
    (c) => [1, 7].includes(relative(c, 4, 2)) && [4, 2],
    'Enthusiasm can turn study into practical work.',
    'Conviction can outrun a careful review.',
  ),
  study(
    'Brahma · angular rulers',
    'Jupiter is angular to the ninth lord, Venus to the eleventh lord and Mercury to the first or tenth lord.',
    (c) => {
      const h = [1, 10].find((n) => angles.includes(relative(c, 3, c.ruler(n))));
      return (
        h !== undefined &&
        angles.includes(relative(c, 4, c.ruler(9))) &&
        angles.includes(relative(c, 5, c.ruler(11))) && [3, 4, 5, c.ruler(h), c.ruler(9), c.ruler(11)]
      );
    },
    'Support from mentors can help turn plans into public work.',
    'Several advisers can pull a project in different directions.',
  ),
  study(
    'Vishnu',
    'The ninth and tenth lords occupy H2 with the natal Navamsa dispositor of the ninth lord.',
    (c) => {
      const ids = [c.ruler(9), c.ruler(10), via(c, 9)];
      return ids.every((i) => c.h[i] === 2) && ids;
    },
    'Teaching and work may reinforce family resources.',
    'Family expectations can constrain career choices.',
  ),
  study(
    'Shiva',
    'The rulers of H5, H9 and H10 occupy H9, H10 and H5 respectively.',
    (c) =>
      c.h[c.ruler(5)] === 9 &&
      c.h[c.ruler(9)] === 10 &&
      c.h[c.ruler(10)] === 5 && [c.ruler(5), c.ruler(9), c.ruler(10)],
    'Learning can inform leadership and creative decisions.',
    'A strong philosophy can become inflexible.',
  ),
  study(
    'Trilochana',
    'The Sun, Moon and Mars occupy three distinct signs of one trine.',
    (c) =>
      c.s.slice(0, 3).every((x, i, s) => house(x, s[(i + 1) % 3]) % 4 === 1 && x !== s[(i + 1) % 3]) && [
        0, 1, 2,
      ],
    'Intent, emotion and effort can work in concert.',
    'Quick reactions may leave little space for reflection.',
  ),
  study(
    'Chandika',
    'A fixed Lagna receives the sixth lord’s aspect. The Sun shares a sign with the natal D9 dispositors of the sixth and ninth lords.',
    (c) =>
      c.asc % 3 === 1 &&
      influences(c, c.ruler(6), 1) &&
      c.together(0, via(c, 6), via(c, 9)) && [0, c.ruler(6), via(c, 6), via(c, 9)],
    'Resolve can sustain difficult service.',
    'Conflict may be taken too personally.',
  ),
  study(
    'Bharati',
    'The natal Navamsa dispositor of the second, fifth or eleventh lord is exalted here and joins a distinct ninth lord.',
    (c) => {
      const p = [2, 5, 11]
        .map((n) => via(c, n))
        .filter((i) => exalt(c, i) && i !== c.ruler(9) && c.together(i, c.ruler(9)));
      return p.length > 0 && [...p, c.ruler(9)];
    },
    'Study and communication may strengthen each other.',
    'Expertise may turn into a need to be right.',
  ),
  study(
    'Amshavatara',
    'Jupiter, Venus and exalted Saturn all occupy angles.',
    (c) => [4, 5, 6].every(c.angle) && exalt(c, 6) && [4, 5, 6],
    'Discipline can help artistic or scholarly work endure.',
    'High standards may make rest difficult.',
  ),
  study(
    'Devendra',
    'With fixed Lagna, H2 exchanges rulers with H10 and H1 exchanges rulers with H11.',
    (c) => c.asc % 3 === 1 && exchange(c, 2, 10) && exchange(c, 1, 11) && [1, 2, 10, 11].map(c.ruler),
    'Relationships can help organize shared resources.',
    'Professional ties may crowd out personal aims.',
  ),
  study(
    'Indra',
    'H5 and H11 exchange their rulers with the Moon in H5.',
    (c) => exchange(c, 5, 11) && c.h[1] === 5 && [1, c.ruler(5), c.ruler(11)],
    'Personal creativity can find a receptive group.',
    'Praise can influence what feels worth making.',
  ),
  study(
    'Ravi',
    'The Sun is in H10. A distinct tenth lord joins Saturn in H3.',
    (c) =>
      c.h[0] === 10 && c.h[6] === 3 && c.ruler(10) !== 6 && c.h[c.ruler(10)] === 3 && [0, 6, c.ruler(10)],
    'Persistent practice may support public responsibility.',
    'Duties can make communication overly formal.',
  ),
  study(
    'Bhaskara',
    'The Moon precedes the Sun by one sign and Mercury follows it by one. Jupiter is fifth or ninth from the Moon.',
    (c) =>
      relative(c, 1, 0) === 12 &&
      relative(c, 3, 0) === 2 &&
      [5, 9].includes(relative(c, 4, 1)) && [1, 0, 3, 4],
    'Curiosity can connect experience with analysis.',
    'A compelling explanation can hide missing evidence.',
  ),
  study(
    'Kulavardhana',
    'Every classical planet occupies a fifth sign counted from Lagna, the Sun or the Moon.',
    (c) => classical.every((i) => c.h[i] === 5 || [0, 1].some((j) => relative(c, i, j) === 5)) && classical,
    'A shared interest can bring generations together.',
    'Inherited expectations can narrow personal choices.',
  ),
  study(
    'Gandharva',
    'The tenth lord is trinal to H7, Jupiter joins or aspects the rising lord, the Sun is exalted and the Moon is in H9.',
    (c) =>
      [3, 7, 11].includes(c.h[c.ruler(10)]) &&
      linked(c, 4, c.ruler(1)) &&
      exalt(c, 0) &&
      c.h[1] === 9 && [0, 1, 4, c.ruler(1), c.ruler(10)],
    'Artistic practice can flourish through collaboration.',
    'Recognition can compete with the work itself.',
  ),
  study(
    'Go',
    'Jupiter in Moolatrikona joins a distinct second lord while the rising lord is exalted.',
    (c) =>
      moola(4, c.data.longitudes[4]) &&
      c.ruler(2) !== 4 &&
      c.together(4, c.ruler(2)) &&
      exalt(c, c.ruler(1)) && [4, c.ruler(2), c.ruler(1)],
    'Care for shared resources can build trust.',
    'Generosity may lead to taking on too many obligations.',
  ),
  study(
    'Chapa · angular exchange',
    'The fourth and tenth lords exchange houses while the rising lord is exalted.',
    (c) => exchange(c, 4, 10) && exalt(c, c.ruler(1)) && [4, 10, 1].map(c.ruler),
    'Home and career may support each other.',
    'Work can follow you home.',
  ),
  study(
    'Makuta',
    'Saturn is in H10. Jupiter is ninth from the ninth lord with a benefic ninth from Jupiter.',
    (c) => {
      const ids = c.at(from(c.h[4], 9), good);
      return (
        ids.length > 0 && c.h[6] === 10 && relative(c, 4, c.ruler(9)) === 9 && [6, 4, c.ruler(9), ...ids]
      );
    },
    'Experience and advice can help with complex duties.',
    'Public responsibility can feel isolating.',
  ),
];

type Association = (c: Chart, ak: number, am: number, pk: number) => ReturnType<Check>;
function add(
  section: string,
  n: number,
  name: string,
  rule: string,
  check: Association,
  benefit: string,
  challenge: string,
) {
  const family = section === '8' ? 'Raja Sambandha' : section === '7' ? 'Raja' : 'Resources';
  studyRules.push(
    define(section === '10' ? 'Dhana' : 'Raja', 'Vedic Astrology 11.' + section + ' (' + n + ')')(
      family + ' · ' + name,
      rule,
      (c) => {
        const [ak, am, , , , pk] = roles(c);
        return check(c, ak, am, pk);
      },
      benefit,
      challenge,
    ),
  );
}
add(
  '8',
  1,
  'Career adviser',
  'AmK or its dispositor joins or aspects the tenth lord.',
  (c, _, m) => {
    const p = [m, lords[c.s[m]]].filter((i) => linked(c, i, c.ruler(10)));
    return p.length > 0 && [...p, c.ruler(10)];
  },
  'Advice can improve a difficult professional decision.',
  'Relying too heavily on a sponsor can narrow options.',
);
add(
  '8',
  2,
  'Unobstructed gains',
  'The eleventh lord aspects H11. No classical malefic occupies or aspects H10 or H11.',
  (c) =>
    influences(c, c.ruler(11), 11) && [10, 11].every((h) => !c.influence(h, tough).length) && [c.ruler(11)],
  'Work can benefit from a supportive network.',
  'A friendly group can discourage dissent.',
);
add(
  '8',
  3,
  'Shared purpose',
  'AK and AmK occupy the same sign.',
  (c, a, m) => c.together(a, m) && [a, m],
  'Work may feel closely tied to personal purpose.',
  'A setback at work may feel personal.',
);
add(
  '8',
  4,
  'Adviser dignity',
  'AmK occupies its own or exaltation sign.',
  (c, _, m) => c.strong(m) && [m],
  'Specialist knowledge can be trusted by colleagues.',
  'Being the usual adviser may create extra work.',
);
add(
  '8',
  5,
  'Adviser trine',
  'AmK occupies H1, H5 or H9.',
  (c, _, m) => [1, 5, 9].includes(c.h[m]) && [m],
  'Sharing knowledge can extend professional ties.',
  'Recognition can distract from continued learning.',
);
add(
  '8',
  6,
  'Adviser alignment',
  'AmK stands in an angle or trine from AK.',
  (c, a, m) => [1, 4, 5, 7, 9, 10].includes(relative(c, m, a)) && [a, m],
  'Personal aims may align with an advisory role.',
  'Work can overshadow unrelated interests.',
);
add(
  '8',
  7,
  'Service and courage',
  'Classical malefics occupy the third and sixth from Lagna, Arudha Lagna and AK.',
  (c, a) => {
    const sets = [1, house(arudhas(c.data)[0].index, c.asc), c.h[a]].flatMap((x) =>
      [3, 6].map((h) => c.at(from(x, h), tough)),
    );
    return sets.every((g) => g.length > 0) && [a, ...sets.flat()];
  },
  'Determination can help coordinate people under pressure.',
  'Treating every task as a contest can tire a group.',
);
add(
  '8',
  8,
  'Guiding principle',
  'AK is angular or trinal in own or exalted dignity and joins or aspects the ninth lord.',
  (c, a) => c.strong(a) && c.apex(a) && linked(c, a, c.ruler(9)) && [a, c.ruler(9)],
  'An ethical commitment may guide leadership.',
  'Conviction can limit willingness to compromise.',
);
add(
  '8',
  9,
  'Lunar guide',
  'AK rules the Moon sign and rises with a benefic.',
  (c, a) => lords[c.s[1]] === a && c.h[a] === 1 && withGood(c, a).length > 0 && [a, 1, ...withGood(c, a)],
  'Listening closely may bring advisory opportunities.',
  'Others may expect constant emotional support.',
);
add(
  '8',
  10,
  'Benefic counsel',
  'AK joins a benefic in H5, H7, H9 or H10.',
  (c, a) => [5, 7, 9, 10].includes(c.h[a]) && withGood(c, a).length > 0 && [a, ...withGood(c, a)],
  'Cooperation may open doors to shared work.',
  'Personal boundaries may become blurred.',
);
add(
  '8',
  11,
  'Fortune projection',
  'A9 falls in Lagna or AK occupies H9.',
  (c, a) => (c.h[a] === 9 ? [a] : arudhas(c.data)[8].index === c.asc && [c.ruler(9)]),
  'A reputation for learning may attract help.',
  'A public image can be hard to maintain.',
);
add(
  '8',
  12,
  'Benefic alliance',
  'The eleventh lord occupies H11 without a classical malefic aspect and AK joins a benefic.',
  (c, a) =>
    c.h[c.ruler(11)] === 11 &&
    !tough.some((i) => influences(c, i, 11)) &&
    withGood(c, a).length > 0 && [a, c.ruler(11), ...withGood(c, a)],
  'Longstanding alliances may support shared goals.',
  'One circle may become too influential.',
);
add(
  '8',
  13,
  'Public exchange',
  'The first and tenth lords exchange their houses.',
  (c) => exchange(c, 1, 10) && [c.ruler(1), c.ruler(10)],
  'Initiative can translate directly into leadership.',
  'An official position may become too central to identity.',
);
add(
  '8',
  14,
  'Lunar support',
  'Moon and Venus are both fourth from AK.',
  (c, a) => relative(c, 1, a) === 4 && c.together(1, 5) && [1, 5, a],
  'Hospitality can support public relationships.',
  'Keeping everyone comfortable can be costly.',
);
add(
  '8',
  15,
  'Creative counsel',
  'A distinct Lagna lord or AK joins the fifth lord in an angle or trine.',
  (c, a) => {
    const x = c.ruler(5),
      p = [a, c.ruler(1)].filter((i) => i !== x && c.together(i, x));
    return c.apex(x) && p.length > 0 && [x, ...p];
  },
  'Creative advice may be welcomed by decision makers.',
  'Recognition may depend on a few listeners.',
);
add(
  '7',
  1,
  'Two conjunctions',
  'AK joins PK and the first lord joins the fifth lord.',
  (c, a, _, p) => c.together(a, p) && c.together(c.ruler(1), c.ruler(5)) && [a, p, c.ruler(1), c.ruler(5)],
  'Creative projects may bring a sense of purpose.',
  'Personal expectations may put pressure on collaborators.',
);
add(
  '7',
  3,
  'Supported ninth lord',
  'The ninth lord and AK each occupy H1, H5 or H7 and receive benefic aspects.',
  (c, a) => {
    const ids = [c.ruler(9), a];
    return (
      ids.every((i) => [1, 5, 7].includes(c.h[i]) && allied(c, i).length > 0) && [
        ...ids,
        ...ids.flatMap((i) => allied(c, i)),
      ]
    );
  },
  'Teaching may connect you to supportive partners.',
  'Strong guidance can leave little room for independence.',
);
add(
  '7',
  4,
  'Benefic houses',
  'Benefics fill the second, fourth and fifth from both AK and the first lord.',
  (c, a) => {
    const g = [a, c.ruler(1)].flatMap((i) => [2, 4, 5].map((n) => c.at(from(c.h[i], n), good)));
    return g.every((p) => p.length > 0) && [a, c.ruler(1), ...g.flat()];
  },
  'Resources may support a sustained course of study.',
  'Comfort can delay testing skills under pressure.',
);
add(
  '7',
  5,
  'Strength through effort',
  'Malefics occupy or aspect the third and sixth from both AK and the first lord.',
  (c, a) => {
    const g = [a, c.ruler(1)].flatMap((i) => [3, 6].map((n) => c.influence(from(c.h[i], n), tough)));
    return g.every((p) => p.length > 0) && [a, c.ruler(1), ...g.flat()];
  },
  'Repetition may build skill with demanding tasks.',
  'Competition can spill into ordinary conversations.',
);
add(
  '7',
  12,
  'Trinal lords',
  'The fifth and ninth lords share a sign or aspect each other.',
  (c) => {
    const a = c.ruler(5),
      b = c.ruler(9);
    return (c.together(a, b) || (c.sees(a, b) && c.sees(b, a))) && [a, b];
  },
  'Learning may enrich creative work.',
  'A favourite theory can crowd out alternatives.',
);
add(
  '7',
  9,
  'Three rising signs',
  'A classical planet in its own or exaltation sign rises in each of D1, D3 and D9. The planets may differ.',
  (c) => {
    const groups = (['D1', 'D3', 'D9'] as const).map((id) => {
      const rising = signOf(divide(c.natal.asc, id));
      return classical.filter(
        (i) =>
          signOf(divide(c.natal.longitudes[i], id)) === rising &&
          (lords[rising] === i || exalted[i] === rising),
      );
    });
    return groups.every((g) => g.length > 0) && groups.flat();
  },
  'Confidence can carry across different responsibilities.',
  'It can be easy to overlook the need for help.',
);
add(
  '7',
  14,
  'Fifth lord in an angle',
  'The fifth lord joins the first or ninth lord in H1, H4 or H10.',
  (c) => {
    const i = c.ruler(5),
      p = [1, 9].map(c.ruler).filter((j) => j !== i && c.together(i, j));
    return [1, 4, 10].includes(c.h[i]) && p.length > 0 && [i, ...p];
  },
  'Ideas can find a visible platform.',
  'Public attention can make experimentation harder.',
);
add(
  '7',
  15,
  'Supported Vargottama Moon',
  'The Moon shares a sign in natal D1 and D9, is dignified here and receives at least four classical aspects.',
  (c) => {
    const p = classical.filter((i) => c.sees(i, 1));
    return c.strong(1) && signOf(c.natal.longitudes[1]) === nav(c, 1) && p.length >= 4 && [1, ...p];
  },
  'Strong responsiveness can aid public communication.',
  'Taking in too many viewpoints may be tiring.',
);
add(
  '7',
  16,
  'Four dignities',
  'At least four classical planets are exalted or occupy their Moolatrikona ranges.',
  (c) => {
    const p = classical.filter((i) => exalt(c, i) || moola(i, c.data.longitudes[i]));
    return p.length >= 4 && p;
  },
  'Several well-developed abilities can reinforce each other.',
  'High expectations can be difficult to sustain.',
);
add(
  '7',
  17,
  'Angles and effort',
  'Mercury, Jupiter and Venus occupy angles. Sun, Mars and Saturn each occupy H3, H6 or H11.',
  (c) => good.every(c.angle) && tough.every((i) => [3, 6, 11].includes(c.h[i])) && [...good, ...tough],
  'Practical effort can complement cooperation.',
  'A full schedule may leave little recovery time.',
);
add(
  '10',
  12,
  'Pressure on speech',
  'Mars and Saturn share H2 without an aspect from Mercury.',
  (c) => c.h[2] === 2 && c.h[6] === 2 && !c.sees(3, 2) && [2, 6],
  'Deliberate planning may help conserve resources.',
  'Tense speech can strain family discussions.',
);
add(
  '10',
  13,
  'Solar restraint',
  'Saturn aspects the Sun in H2.',
  (c) => c.h[0] === 2 && c.sees(6, 0) && [0, 6],
  'Patience may help with long-term obligations.',
  'Self-criticism can make it hard to ask for support.',
);
