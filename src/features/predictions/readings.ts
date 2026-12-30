// Interpretive prompts, kept separate from the astronomical calculations.
export const tendencies = [
  {
    theme: 'Leadership',
    gift: 'Taking responsibility can give others a clear direction.',
    risk: 'Wanting recognition can make it harder to share credit.',
    action: 'Choose one responsibility and agree on who makes the final call.',
  },
  {
    theme: 'Sensitivity',
    gift: 'Noticing a shift in mood can help you respond to what someone needs.',
    risk: 'Another person’s mood can be easy to take personally.',
    action: 'Check your first impression with a question before reacting.',
  },
  {
    theme: 'Initiative',
    gift: 'Decisive action can break a long stalemate.',
    risk: 'Moving quickly can turn a difference of opinion into a contest.',
    action: 'Try a small, reversible step before committing to a larger one.',
  },
  {
    theme: 'Communication',
    gift: 'Comparing details and putting them into words can clarify a problem.',
    risk: 'Revisiting every option can delay a useful decision.',
    action: 'Write down the agreement and check that both sides read it the same way.',
  },
  {
    theme: 'Learning',
    gift: 'A wider perspective can help you teach or guide someone.',
    risk: 'Optimism can make a promise bigger than the available time.',
    action: 'Test an assumption with someone who has done this before.',
  },
  {
    theme: 'Harmony',
    gift: 'A sense of fairness and style can bring people together.',
    risk: 'Keeping everyone happy can leave a real disagreement unresolved.',
    action: 'Say what you value before looking for a compromise.',
  },
  {
    theme: 'Discipline',
    gift: 'Steady effort can turn a difficult task into a reliable routine.',
    risk: 'A high standard can make ordinary delays feel like failure.',
    action: 'Break a long commitment into milestones you can review.',
  },
  {
    theme: 'Experimentation',
    gift: 'An unfamiliar approach can reveal possibilities others overlook.',
    risk: 'The appeal of novelty can obscure the work needed to sustain it.',
    action: 'Run a short trial and decide in advance what would make it worthwhile.',
  },
  {
    theme: 'Discernment',
    gift: 'Stepping back can reveal what is essential.',
    risk: 'Quiet withdrawal can be mistaken for a lack of interest.',
    action: 'Explain what you are setting aside and which commitments still matter.',
  },
];

export const situations = [
  'how you introduce yourself and respond under pressure',
  'family conversations and decisions about shared priorities',
  'everyday conversations, writing and practising a skill',
  'home routines and the way you create a sense of belonging',
  'creative work, study and the way you share an idea',
  'work routines and how you handle repeated obstacles',
  'one-to-one commitments and negotiations',
  'changes of plan and responsibilities shared with others',
  'a course of study, a teacher or a change of perspective',
  'visible work, leadership and public commitments',
  'friendships, group projects and longer-term ambitions',
  'private work, rest and what you choose to let go',
];

const moonReadings = [
  'Feelings may show readily in your expression. You may pick up the mood of a room before anyone speaks.',
  'Your tone of voice may reveal how secure you feel, particularly in family conversations.',
  'Writing or talking through an experience may help you understand your own reaction.',
  'A change in the atmosphere at home may have a strong effect on your sense of ease.',
  'A creative activity may give feelings a form that is easier to share.',
  'A predictable daily rhythm may help you feel settled when demands are changing.',
  'A partner’s tone may strongly influence how you experience a conversation.',
  'Uncertainty over shared plans may bring a need for reassurance or privacy.',
  'A sense of belonging may shape which teachers and beliefs you trust.',
  'Feedback on public work may feel personal, even when it concerns a small detail.',
  'Your enthusiasm for a goal may rise and fall with the support of your group.',
  'Time alone may help you sort through feelings you absorbed during a busy day.',
];

export function placementReading(planet: number, house: number) {
  if (planet === 1) return moonReadings[house - 1];
  return tendencies[planet].theme + ' may be especially visible in ' + situations[house - 1] + '.';
}

// Each pair illustrates the occupied house of the subperiod lord.
const examples = [
  ['you find a clearer way to introduce yourself', 'you feel pressure to live up to a first impression'],
  [
    'a family conversation brings priorities into focus',
    'a difference over what matters most takes time to resolve',
  ],
  ['regular practice makes it easier to share your work', 'too many messages interrupt the practice itself'],
  ['a new routine makes home feel more settled', 'different needs at home compete for your attention'],
  ['a creative idea finds an audience', 'feedback sends you back to revise the first version'],
  ['a recurring task becomes easier to manage', 'extra responsibilities crowd out your usual routine'],
  ['a partnership gives both people a clearer role', 'one person expects more than the other agreed to'],
  [
    'a change of plan helps clarify shared responsibilities',
    'an unspoken assumption complicates the handover',
  ],
  ['a teacher opens up a new subject', 'a familiar belief becomes harder to reconcile with experience'],
  ['a project gives you more visibility at work', 'greater visibility brings conflicting expectations'],
  ['a group helps you move toward a goal', 'the group’s priorities pull you away from your own'],
  ['quiet time helps you finish work behind the scenes', 'it becomes harder to protect time for rest'],
];

export function periodExample(home: number, supported: boolean, challenged: boolean) {
  const [opening, pressure] = examples[home - 1];
  if (!supported && !challenged) return;
  const text = supported ? (challenged ? opening + ', but ' + pressure : opening) : pressure;
  return text[0].toUpperCase() + text.slice(1) + '.';
}
