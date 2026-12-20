import { define, difficult, houses, good, tough, classical, names, type Definition } from './context';

const exchange = define('Exchange', 'Phaladipika 6.32–34');
const topics = [
  'identity',
  'resources',
  'initiative',
  'home',
  'creativity',
  'service',
  'partnerships',
  'shared obligations',
  'learning',
  'work',
  'networks',
  'retreat',
];
const difficultHouse = (n: number) => difficult.includes(n);
export const exchanges = houses.flatMap((a) =>
  houses
    .filter((b) => b > a)
    .map((b) => {
      const category = [a, b].some(difficultHouse) ? 'Dainya' : [a, b].includes(3) ? 'Khala' : 'Maha';
      const theme = topics[a - 1] + ' and ' + topics[b - 1];
      return exchange(
        category + ' Parivartana · H' + a + ' ↔ H' + b,
        'The lord of H' + a + ' sits in H' + b + ' and the distinct lord of H' + b + ' sits in H' + a + '.',
        ({ ruler, h }) => h[ruler(a)] === b && h[ruler(b)] === a && [ruler(a), ruler(b)],
        category === 'Dainya'
          ? 'Working through a shared obstacle may connect ' + theme + '.'
          : category === 'Khala'
            ? 'Repeated personal effort can build a bridge between ' + theme + '.'
            : 'Mutual support between ' + theme + ' can give progress in one area a second outlet.',
        category === 'Dainya'
          ? 'An unresolved obligation can carry over between ' + theme + '.'
          : category === 'Khala'
            ? 'Uneven effort can make progress in ' + theme + ' feel unpredictable.'
            : 'When ' + theme + ' depend on each other, a delay in one can hold up the other.',
      );
    }),
);

const bhava = define('House Yogas', 'Phaladipika 6 · house-lord Yogas');
const supported = [
  'Chamara · H1',
  'Dhenu',
  'Shaurya',
  'Jaladhi',
  'Chatra · H5',
  'Astra',
  'Kama',
  'Asura',
  'Bhagya',
  'Khyati',
  'Parijata · H11',
  'Musala · H12',
];
const strained = [
  'Ava',
  'Nihsva',
  'Mriti',
  'Kuhu',
  'Pamara',
  'Harsha',
  'Dushkriti',
  'Sarala',
  'Nirbhagya',
  'Duryoga',
  'Daridra',
  'Vimala',
];
const themes = [
  [
    'Self-direction can grow with steady encouragement.',
    'A strong public identity can make changing course awkward.',
    'Regular routines may rebuild a sense of agency.',
    'Outside demands may compete with personal priorities.',
  ],
  [
    'Careful speech can help a family coordinate shared resources.',
    'Maintaining a reputation for generosity can create pressure.',
    'Clear agreements can help protect a shared budget.',
    'Stress around resources may spill into speech.',
  ],
  [
    'Practice can turn a brave first attempt into a skill.',
    'Courage can be mistaken for readiness.',
    'Small repeatable tasks can restore confidence.',
    'Comparing progress with peers can discourage practice.',
  ],
  [
    'A dependable home base can make study easier.',
    'Comfort may discourage a necessary change.',
    'A simple home routine can give a sense of stability.',
    'Changes at home may divide attention.',
  ],
  [
    'Mentoring and creative work can reinforce each other.',
    'Praise can become more compelling than curiosity.',
    'Learning in small steps can make experimentation safer.',
    'Fear of criticism may interrupt creative work.',
  ],
  [
    'Technical discipline can help solve a recurring problem.',
    'The habit of correcting mistakes may become overly critical.',
    'Facing a demanding routine can develop persistence.',
    'A focus on defeating obstacles can keep conflict alive.',
  ],
  [
    'Reciprocity may make cooperation enjoyable.',
    'An agreeable arrangement can still need boundaries.',
    'Explicit expectations can help rebuild trust.',
    'Unspoken differences may strain agreements.',
  ],
  [
    'Careful investigation can reveal hidden dependencies.',
    'Insight into other people’s motives can turn into suspicion.',
    'Patience with uncertainty can support resilience in change.',
    'Repeated changes may encourage unnecessary vigilance.',
  ],
  [
    'Guidance from teachers can broaden experience.',
    'Admiration can make a teacher difficult to question.',
    'Checking assumptions may deepen independent judgment.',
    'A disagreement about principles may feel personal.',
  ],
  [
    'Taking responsibility can build credibility at work.',
    'Public recognition can make private goals less visible.',
    'Reviewing the process can reveal where work is being lost.',
    'Effort and recognition may seem out of step.',
  ],
  [
    'A broad network may help a project find an audience.',
    'A large group can bring conflicting requests.',
    'Smaller shared goals can make support more dependable.',
    'Counting on uncertain gains can complicate commitments.',
  ],
  [
    'A disciplined retreat can protect time for reflection.',
    'Solitude can turn into withdrawal without regular contact.',
    'Deliberate limits may help conserve time and resources.',
    'Strict self-reliance may make asking for help difficult.',
  ],
];
export const houseYogas = houses.flatMap((n, i) => {
  const [yes, cost, help, stress] = themes[i];
  return [
    bhava(
      supported[i],
      'A benefic occupies or fully aspects H' +
        n +
        '. Its lord is outside H6, H8 and H12, in an own or exaltation sign and not combust.',
      (c) => {
        const p = c.ruler(n),
          support = c.influence(n, good);
        return !!support.length && !difficultHouse(c.h[p]) && c.strong(p) && !c.burned[p] && [p, ...support];
      },
      yes,
      cost,
    ),
    bhava(
      strained[i],
      'The lord of H' +
        n +
        ' is in H6, H8 or H12, or receives a conjunction or full aspect from a different malefic.',
      (c) => {
        const p = c.ruler(n),
          stressors = c.influence(c.h[p], tough).filter((x) => x !== p);
        return (difficultHouse(c.h[p]) || stressors.length > 0) && [p, ...stressors];
      },
      help,
      stress,
    ),
  ];
});

// Encode each combination of two through six classical planets once.
// A larger cluster is read as a unit rather than generating every subset.
const strengths = [
  'direction',
  'responsiveness',
  'initiative',
  'analysis',
  'judgment',
  'diplomacy',
  'patience',
];
const pressures = [
  'pride',
  'changing moods',
  'haste',
  'overthinking',
  'excess confidence',
  'approval seeking',
  'rigidity',
];
export const conjunctions: Definition[] = [];
for (let mask = 1; mask < 128; mask++) {
  const ids = classical.filter((i) => mask & (1 << i));
  if (ids.length < 2 || ids.length > 6 || mask === 9 || mask === 6) continue;
  const name = names(ids);
  const yoga = define('Conjunctions', 'Saravali ' + (13 + ids.length) + ' · ' + ids.length + ' planets');
  const list = (items: string[]) =>
    new Intl.ListFormat('en', { type: 'conjunction' }).format(ids.map((i) => items[i]));
  conjunctions.push(
    yoga(
      'Yuti · ' + name,
      'Exactly these ' + ids.length + ' classical planets share one sign. The nodes are ignored.',
      (c) => c.together(...ids) && c.at(c.h[ids[0]]).length === ids.length && ids,
      'One area of life draws on ' +
        list(strengths) +
        '. Look for a task where these qualities can reinforce each other.',
      'Under pressure, notice whether ' + list(pressures) + ' are competing for attention.',
    ),
  );
}
