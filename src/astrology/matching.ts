import { house, signOf } from './analysis';
import { signs } from './chart';
import { taraBala } from './indicators';
import { maitri } from './relationships';
import { lords, mansion, planets } from './sky';
import { divide } from './varga';

// Indices follow Ashwini through Revati. For directional rules A is
// the traditional bride row and B the groom column, regardless of gender.
const animals = [
  'Horse',
  'Elephant',
  'Sheep',
  'Serpent',
  'Dog',
  'Cat',
  'Rat',
  'Cow',
  'Buffalo',
  'Tiger',
  'Deer',
  'Monkey',
  'Mongoose',
  'Lion',
];
const animal = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const syllables = [
  'Chu Che Cho La',
  'Li Lu Le Lo',
  'A I U E',
  'O Va Vi Vu',
  'Ve Vo Ka Ki',
  'Ku Gha Nga Chha',
  'Ke Ko Ha Hi',
  'Hu He Ho Da',
  'Di Du De Do',
  'Ma Mi Mu Me',
  'Mo Ta Ti Tu',
  'Te To Pa Pi',
  'Pu Sha Na Tha',
  'Pe Po Ra Ri',
  'Ru Re Ro Ta',
  'Ti Tu Te To',
  'Na Ni Nu Ne',
  'No Ya Yi Yu',
  'Ye Yo Bha Bhi',
  'Bhu Dha Pha Dha',
  'Bhe Bho Ja Ji',
  'Ju Je Jo Gha',
  'Ga Gi Gu Ge',
  'Go Sa Si Su',
  'Se So Da Di',
  'Du Tha Jha Na',
  'De Do Cha Chi',
];
const gana = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const varnas = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];
const groups = ['Human', 'Quadruped', 'Aquatic', 'Insect'];
const vashya = [1, 1, 0, 2, 1, 0, 0, 3, 1, 2, 2, 2];
// Muhurta Chintamani convention, four Vashya classes. Traditional
// Yoni chart uses directional values for some intermediate pairs.
const yoni = [
  '42322333013221',
  '24322333322220',
  '33432313313031',
  '22342211222202',
  '22224112210221',
  '22321402212222',
  '22211042222221',
  '32312224303231',
  '03322223412223',
  '12121120142122',
  '32320223214222',
  '23022222212423',
  '22302223222242',
  '10121211322224',
];
export function birthStar(moon: number) {
  const { index: i, pada, name } = mansion(moon);
  const sign = signOf(moon);
  return {
    i,
    pada,
    name,
    sign,
    lord: lords[sign],
    syllable: syllables[i].split(' ')[pada - 1],
    yoni: animals[animal[i]],
    gana: ['Deva', 'Manushya', 'Rakshasa'][gana[i]],
    nadi: ['Adi', 'Madhya', 'Antya'][[0, 1, 2, 2, 1, 0][i % 6]],
    varna: varnas[[2, 1, 0, 3][sign % 4]],
    vashya: groups[vashya[sign]],
    rajju: ['Foot', 'Waist', 'Navel', 'Neck', 'Head', 'Neck', 'Navel', 'Waist', 'Foot'][i % 9],
  };
}
const pair = (a: string, b: string) => a + ' · ' + b;
export function matching(first: number, second: number) {
  const a = birthStar(first),
    b = birthStar(second);
  const distance = house(b.sign, a.sign);
  const t = taraBala(first, second),
    reverse = taraBala(second, first);
  const tara = [t, reverse].reduce((sum, x) => sum + ([2, 4, 6].includes(x.index) ? 0 : 1.5), 0);
  const affinity = maitri(a.lord, b.lord);
  const points = Number(yoni[animal[a.i]][animal[b.i]]);
  const temperament = [
    [6, 5, 1],
    [6, 6, 0],
    [0, 0, 6],
  ][gana[a.i]][gana[b.i]];
  const bhakoot = [2, 12, 5, 9, 6, 8].includes(distance) ? 0 : 7;
  const nadi = a.nadi === b.nadi ? 0 : 8;
  const rows: [string, number, string, string][] = [
    [
      'Varna',
      Number(varnas.indexOf(b.varna) >= varnas.indexOf(a.varna)),
      pair(a.varna, b.varna),
      'Compare Moon-sign elements in the traditional order Air, Earth, Fire, Water. B equal to or later than A earns one point. These labels describe signs only.',
    ],
    [
      'Vashya',
      [
        [2, 0.5, 0.5, 1],
        [0.5, 2, 2, 2],
        [0.5, 2, 2, 2],
        [1, 2, 2, 2],
      ][vashya[a.sign]][vashya[b.sign]],
      pair(a.vashya, b.vashya),
      'Four classes. Human with insect earns 1, human with another unlike class earns ½. All other pairs earn 2.',
    ],
    [
      'Tara',
      tara,
      pair(t.name, reverse.name),
      'Each direction earns 1½ unless the inclusive count falls on 3, 5 or 7 in a nine-star cycle.',
    ],
    [
      'Yoni',
      points,
      pair(a.yoni, b.yoni),
      'The 14-animal table scores from 0 for opposite pairs to 4 for the same animal.',
    ],
    [
      'Graha Maitri',
      affinity,
      pair(planets[a.lord], planets[b.lord]),
      'Natural friendship of the two Moon-sign rulers. Identical or mutually friendly rulers earn 5.',
    ],
    [
      'Gana',
      temperament,
      pair(a.gana, b.gana),
      'Equal groups earn 6. Deva with Manushya earns 5, the reverse 6. Deva with Rakshasa earns 1, other pairs 0.',
    ],
    [
      'Bhakoot',
      bhakoot,
      pair(signs[a.sign], signs[b.sign]),
      'The Moon-sign distances 2/12, 5/9 and 6/8 earn zero. Other pairs earn 7.',
    ],
    ['Nadi', nadi, pair(a.nadi, b.nadi), 'Different birth-star groups earn 8. The same group earns zero.'],
  ];
  const exceptions: string[] = [];
  if (!bhakoot && affinity === 5 && nadi)
    exceptions.push('Bhakoot exception · same or mutually friendly rulers and different Nadis.');
  const nav = (v: number) => lords[signOf(divide(v, 'D9'))];
  if (!temperament && affinity === 5 && maitri(nav(first), nav(second)) === 5)
    exceptions.push('Gana exception · compatible rulers in both D1 and D9.');
  if (
    (!nadi || !temperament) &&
    ((a.sign === b.sign) !== (a.i === b.i) || (a.i === b.i && a.pada !== b.pada))
  )
    exceptions.push(
      'Some schools set aside Nadi or Gana when a shared sign or star is distinguished by the other placement or Pada.',
    );
  const vasya = [[4, 7], [3, 6], [5], [7, 8], [6], [1, 11], [9, 5], [3], [11], [0, 10], [0], [9]];
  const vedha = [
    [0, 17],
    [1, 16],
    [2, 15],
    [3, 14],
    [4, 13, 22],
    [5, 21],
    [6, 20],
    [7, 19],
    [8, 18],
    [9, 26],
    [10, 25],
    [11, 24],
    [12, 23],
  ];
  const tamil: [string, boolean, string][] = [
    [
      'Dina',
      [1, 3, 5, 7, 8].includes(t.index),
      'Count ' + t.count + ' · positions 2, 4, 6, 8 or 9 in each cycle.',
    ],
    ['Gana', temperament >= 5, 'Same group or a Deva and Manushya pairing.'],
    ['Mahendra', t.count >= 4 && t.count % 3 === 1, 'Count 4, 7, 10, 13, 16, 19, 22 or 25.'],
    ['Stree Deergha', t.count > 13, 'More than 13 stars inclusively from A to B.'],
    ['Yoni', points > 0, pair(a.yoni, b.yoni) + ' · exclude traditional opposites.'],
    [
      'Rasi',
      distance >= 7 || (distance === 1 && a.i !== b.i),
      'Sign count ' + distance + ' · 7 or later, or shared sign with different stars.',
    ],
    ['Rasi Adhipati', affinity >= 4, 'Same lord or a friend paired with a friend or neutral.'],
    [
      'Vasiya',
      vasya[a.sign].includes(b.sign) || vasya[b.sign].includes(a.sign),
      'Check the Tamil sign affinity table in either direction.',
    ],
    ['Rajju', a.rajju !== b.rajju, pair(a.rajju, b.rajju) + ' · different groups.'],
    [
      'Vedha',
      a.i === b.i || !vedha.some((v) => v.includes(a.i) && v.includes(b.i)),
      'Exclude the twelve opposing pairs and the Mrigashira, Chitra and Dhanishtha triad.',
    ],
  ];
  return { a, b, rows, total: rows.reduce((sum, r) => sum + r[1], 0), exceptions, tamil };
}
