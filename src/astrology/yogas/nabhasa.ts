import { angles, classical, define, from, good, houses, tough, type Chart, type Definition } from './context';

const rule = define('Nabhasa', 'Brihat Parashara Hora Shastra 35 · Brihat Jataka 13');
const patterns: Definition[] = [];
const add = (
  name: string,
  description: string,
  test: (c: Chart) => boolean,
  benefit: string,
  challenge: string,
) => {
  patterns.push(rule(name, description, (c) => test(c) && classical, benefit, challenge));
};
const covers = (c: Chart, pool: number[], set: number[]) => set.every((h) => pool.some((i) => c.h[i] === h));
const arranged = (c: Chart, a: number[], b: number[]) =>
  c.pattern(angles) &&
  covers(c, good, a) &&
  covers(c, tough, b) &&
  good.every((i) => a.includes(c.h[i])) &&
  tough.every((i) => b.includes(c.h[i]));
const shape = (start: number, length: number, step = 1) =>
  Array.from({ length }, (_, i) => from(start, 1 + i * step));

add(
  'Rajju',
  'All seven classical planets occupy movable signs.',
  (c) => classical.every((i) => c.s[i] % 3 === 0),
  'Adapting to a move or new assignment may come naturally.',
  'A fresh start can be more tempting than finishing work.',
);
add(
  'Musala',
  'All seven classical planets occupy fixed signs.',
  (c) => classical.every((i) => c.s[i] % 3 === 1),
  'Steady practice can build lasting expertise.',
  'A proven routine can be hard to revise.',
);
add(
  'Nala',
  'All seven classical planets occupy dual signs.',
  (c) => classical.every((i) => c.s[i] % 3 === 2),
  'Working across different subjects can reveal useful connections.',
  'Too many parallel interests can scatter attention.',
);
for (const [name, pool, opposite, benefit, challenge] of [
  [
    'Mala',
    good,
    tough,
    'Support from several directions can make cooperation easier.',
    'Depending on goodwill can make firm boundaries difficult.',
  ],
  [
    'Sarpa',
    tough,
    good,
    'Pressure in public roles can encourage resourcefulness.',
    'Treating every task as a contest may wear down relationships.',
  ],
] as const) {
  add(
    name + ' · Nabhasa',
    (name === 'Mala' ? 'Mercury, Jupiter and Venus' : 'Sun, Mars and Saturn') +
      ' occupy three distinct angular houses. The opposite group is outside the angles.',
    (c) =>
      new Set(pool.map((i) => c.h[i])).size === 3 &&
      pool.every(c.angle) &&
      opposite.every((i) => !c.angle(i)),
    benefit,
    challenge,
  );
}
add(
  'Gada',
  'The seven occupy exactly two successive angles, including H10 and H1 across the boundary.',
  (c) => angles.some((n) => c.pattern([n, from(n, 4)])),
  'A clear pair of priorities can support sustained effort.',
  'Competing obligations can leave little time for recovery.',
);
add(
  'Shakata · Nabhasa',
  'All seven occupy H1 and H7, with both filled.',
  (c) => c.pattern([1, 7]),
  'One-to-one work can clarify personal priorities.',
  'It may take effort to balance autonomy with partnership.',
);
add(
  'Vihaga',
  'All seven occupy H4 and H10, with both filled.',
  (c) => c.pattern([4, 10]),
  'Private preparation can support visible work.',
  'Home and public commitments can pull in opposite directions.',
);
add(
  'Shringataka',
  'The seven fill H1, H5 and H9 only.',
  (c) => c.pattern([1, 5, 9]),
  'Learning can become a consistent source of creative work.',
  'Belief in an idea can get ahead of testing it.',
);
add(
  'Hala',
  'The seven fill a trine starting at H2, H3 or H4 only.',
  (c) => [2, 3, 4].some((n) => c.pattern(shape(n, 3, 4))),
  'Regular effort and practical skills can reinforce one another.',
  'A familiar method can crowd out experimentation.',
);
add(
  'Vajra',
  'The seven cover all angles. Mercury, Jupiter and Venus occupy H1 and H7, Sun, Mars and Saturn H4 and H10.',
  (c) => arranged(c, [1, 7], [4, 10]),
  'Strong alliances can help with demanding responsibilities.',
  'Private pressures may be hard to explain to supportive partners.',
);
add(
  'Yava',
  'The seven cover all angles. Mercury, Jupiter and Venus occupy H4 and H10, Sun, Mars and Saturn H1 and H7.',
  (c) => arranged(c, [4, 10], [1, 7]),
  'A stable base can encourage courageous negotiation.',
  'Directness in a partnership may feel more forceful than intended.',
);
add(
  'Kamala',
  'All seven fill H1, H4, H7 and H10 only.',
  (c) => c.pattern(angles),
  'Several areas of life can provide opportunities for action.',
  'Responding to every visible demand can crowd out reflection.',
);
add(
  'Vapi',
  'All seven are outside H1, H4, H7 and H10.',
  (c) => classical.every((i) => !c.angle(i)),
  'Work behind the scenes can build useful reserves.',
  'Quiet contributions may go unnoticed unless made visible.',
);
for (const [name, start, length, benefit, challenge] of [
  [
    'Yupa',
    1,
    4,
    'Personal skills can become a dependable resource at home.',
    'A close circle can limit contact with unfamiliar ideas.',
  ],
  [
    'Shara',
    4,
    4,
    'Focused service can help settle practical disagreements.',
    'Correcting a problem can become more important than listening.',
  ],
  [
    'Shakti',
    7,
    4,
    'Cooperation can turn a difficult transition into purposeful work.',
    'Shared responsibilities can feel difficult to put down.',
  ],
  [
    'Danda',
    10,
    4,
    'Structured work can bring clarity to long-term goals.',
    'Responsibility can leave little space for personal needs.',
  ],
  [
    'Nauka',
    1,
    7,
    'Experience across personal and social roles can ease adaptation.',
    'Moving among many roles can dilute a central commitment.',
  ],
  [
    'Kuta',
    4,
    7,
    'Strategic planning can bridge home and professional life.',
    'Private priorities may be hard for colleagues to understand.',
  ],
  [
    'Chatra · Nabhasa',
    7,
    7,
    'Taking responsibility for a group can strengthen trust.',
    'Offering protection can become taking over other people’s choices.',
  ],
  [
    'Chapa',
    10,
    7,
    'A long project can connect ambition with new skills.',
    'A distant goal may distract from ordinary maintenance.',
  ],
] as const) {
  const target = shape(start, length);
  add(
    name,
    'The seven occupy exactly ' + target.map((n) => 'H' + n).join(', ') + '.',
    (c) => c.pattern(target),
    benefit,
    challenge,
  );
}
add(
  'Ardha Chandra',
  'The seven fill seven consecutive houses beginning outside the angles.',
  (c) => houses.some((n) => !angles.includes(n) && c.pattern(shape(n, 7))),
  'Experience in adjacent areas can help coordinate a team.',
  'A broad range of tasks can make delegation important.',
);
add(
  'Chakra · Nabhasa',
  'The seven fill all six odd houses only.',
  (c) => c.pattern(shape(1, 6, 2)),
  'An active approach can bring people together around a goal.',
  'Frequent new commitments can leave little time for consolidation.',
);
add(
  'Samudra',
  'The seven fill all six even houses only.',
  (c) => c.pattern(shape(2, 6, 2)),
  'Patient support can strengthen a network of relationships.',
  'Supporting others can make personal ambitions less visible.',
);
const counts = [
  [
    'Gola',
    'Concentration can encourage unusual depth in one pursuit.',
    'One concern may dominate unrelated decisions.',
  ],
  [
    'Yuga',
    'Two areas of life can develop in close dialogue.',
    'A choice can feel unnecessarily all-or-nothing.',
  ],
  [
    'Shula',
    'A few clear priorities can sharpen resolve.',
    'Disagreements can become entrenched around those priorities.',
  ],
  [
    'Kedara',
    'Practical work can develop steadily across several areas.',
    'Maintaining several commitments can become repetitive.',
  ],
  [
    'Pasha',
    'A web of contacts can help organize common projects.',
    'Too many obligations can make it difficult to say no.',
  ],
  [
    'Dama',
    'Sharing resources across different interests can build goodwill.',
    'Generosity may outpace the time available to follow through.',
  ],
  [
    'Veena',
    'A varied set of interests can support expressive work.',
    'Keeping many interests alive can reduce time for mastery.',
  ],
];
export const nabhasa = [
  ...patterns,
  ...counts.map(([name, benefit, challenge], i) =>
    rule(
      name,
      i === 0
        ? 'All seven classical planets occupy one sign. This shape is shown even when a modality pattern overlaps.'
        : 'The seven classical planets occupy ' +
            (i + 1) +
            ' distinct signs and no earlier Nabhasa pattern applies.',
      (c) => c.occupied.size === i + 1 && (i === 0 || !patterns.some((p) => p.check(c))) && classical,
      benefit,
      challenge,
    ),
  ),
];
