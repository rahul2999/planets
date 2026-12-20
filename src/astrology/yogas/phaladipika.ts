import { angular, exalted, house, signOf } from '../placements';
import { natural, relationship } from '../relationships';
import { lords } from '../sky';
import { solarDay } from '../calendar';
import { divide } from '../varga';
import { aspect, classical, define, good, tough, type Chart, type Definition } from './context';

const rule = (verse: string, group = 'Classical') => define(group, 'Phaladipika ' + verse);
const royal = (verse: number) => rule('7.' + verse, 'Raja');
const strongApex = (c: Chart, i: number) => c.strong(i) && c.apex(i);
const friend = (c: Chart, i: number) => natural(i, lords[c.s[i]]) === 1;
const supportive = (c: Chart, ids: number[]) =>
  ids.every((i) => c.apex(i) && (c.strong(i) || friend(c, i))) && ids;
const friendlyAspects = (c: Chart, i: number) => classical.filter((j) => natural(i, j) === 1 && c.sees(j, i));
const aspectsLagna = (c: Chart, i: number) => aspect(i, house(1, c.h[i]));

// Keep alternative formulations separately identifiable when a name recurs.
export const phala: Definition[] = [
  rule('6.8')(
    'Sushubha',
    'Mercury, Jupiter or Venus occupies H2. No full aspect from the Sun, Mars or Saturn reaches H2.',
    (c) => c.at(2, good).length > 0 && !tough.some((i) => aspect(i, house(2, c.h[i]))) && c.at(2, good),
    'A considerate choice of words can help family discussions.',
    'A preference for agreeable conversations can leave a difficult issue unresolved.',
  ),
  rule('6.14')(
    'Mahabhagya',
    'Day birth with Lagna, Sun and Moon in odd signs, or night birth with all three in even signs. Both patterns are shown without a gender filter. A local sunrise and sunset are required.',
    (c) => {
      const odd = c.asc % 2 === 0;
      return (
        c.s[0] % 2 === c.asc % 2 && c.s[1] % 2 === c.asc % 2 && solarDay(c.natal)?.daylight === odd && [0, 1]
      );
    },
    'Confidence and a sense of timing may support public responsibilities.',
    'Early encouragement can make it easy to overlook the help of others.',
  ),
  rule('6.19')(
    'Pushkala',
    'Distinct rulers of Lagna and the Moon sign are together in an angle or a great friend’s sign for the Moon sign ruler. A planet in its own or exaltation sign fully aspects Lagna.',
    (c) => {
      const i = lords[c.s[1]],
        j = c.ruler(1),
        support = classical.filter((p) => c.strong(p) && aspectsLagna(c, p));
      return (
        i !== j &&
        c.together(i, j) &&
        (c.angle(i) || relationship(c.data, i, lords[c.s[i]]).compound === 2) &&
        !!support.length && [1, i, j, ...support]
      );
    },
    'Reputation may grow through consistent service to a group.',
    'Relying on established connections can make new collaborators feel excluded.',
  ),
  rule('6.19')(
    'Vasumati · Lagna',
    'Mercury, Jupiter and Venus each occupy H3, H6, H10 or H11 from Lagna.',
    (c) => good.every((i) => [3, 6, 10, 11].includes(c.h[i])) && good,
    'Routine work may turn useful skills into resources over time.',
    'Progress measured only by output can hide the need for rest.',
  ),
  rule('6.21')(
    'Shubha Mala',
    'Mercury, Jupiter and Venus fill H5, H6 and H7, one in each.',
    (c) => [5, 6, 7].every((n) => c.at(n, good).length === 1) && good,
    'Creative work can connect daily service with partnership.',
    'Trying to help everyone can leave little time for personal interests.',
  ),
  rule('6.21')(
    'Ashubha Mala',
    'Mercury, Jupiter and Venus fill H6, H8 and H12, one in each.',
    (c) => [6, 8, 12].every((n) => c.at(n, good).length === 1) && good,
    'Experience with setbacks may deepen practical compassion.',
    'Time spent on hidden demands can crowd out visible goals.',
  ),
  rule('6.21', 'Dhana')(
    'Lakshmi · Phaladipika',
    'Venus and the ninth lord each occupy an angle or trine in an own or exaltation sign.',
    (c) => strongApex(c, 5) && strongApex(c, c.ruler(9)) && [5, c.ruler(9)],
    'A generous approach may connect personal resources with learning.',
    'The wish to appear generous can encourage commitments beyond capacity.',
  ),
  rule('6.21', 'Lunar')(
    'Gauri',
    'The Moon is in Taurus or Cancer in an angle or trine and receives a full aspect from Jupiter.',
    (c) => strongApex(c, 1) && c.sees(4, 1) && [1, 4],
    'An encouraging presence can help others feel at ease.',
    'An expectation of constant composure may leave feelings unspoken.',
  ),
  rule('6.28')(
    'Srikantha',
    'The Lagna lord, Sun and Moon are each in an angle or trine in an own, exaltation or natural friend’s sign.',
    (c) => supportive(c, [c.ruler(1), 0, 1]),
    'Regular reflection can support a steady commitment to personal values.',
    'A demanding practice can leave too little room for flexibility.',
  ),
  rule('6.28')(
    'Srinatha · Phaladipika',
    'Venus, the ninth lord and Mercury are each in an angle or trine in an own, exaltation or natural friend’s sign.',
    (c) => supportive(c, [5, c.ruler(9), 3]),
    'Articulate speech can make a shared tradition accessible.',
    'A polished presentation may hide an unresolved disagreement.',
  ),
  rule('6.28')(
    'Virinchi',
    'Jupiter, the fifth lord and Saturn are each in an angle or trine in an own, exaltation or natural friend’s sign.',
    (c) => supportive(c, [4, c.ruler(5), 6]),
    'Patient study can grow into a lasting teaching practice.',
    'Respect for an established method may delay a useful experiment.',
  ),
  rule('6.35')(
    'Kahala · Phaladipika',
    'The ruler of the sign occupied by the fourth lord is in an angle or trine in its own or exaltation sign.',
    (c) => {
      const a = c.ruler(4),
        b = lords[c.s[a]];
      return strongApex(c, b) && [a, b];
    },
    'A supportive home base may give a difficult undertaking stability.',
    'A strong sense of responsibility can make delegation uncomfortable.',
  ),
  rule('6.35')(
    'Parvata · Phaladipika',
    'The Lagna lord and the dispositor of the twelfth lord each occupy an angle or trine in an own or exaltation sign.',
    (c) => {
      const a = c.ruler(1),
        b = c.ruler(12),
        d = lords[c.s[b]];
      return strongApex(c, a) && strongApex(c, d) && [a, b, d];
    },
    'Protected time for preparation may help sustain a long project.',
    'A preference for self-sufficiency can delay asking for support.',
  ),
  rule('6.42')(
    'Adhi · Lagna',
    'Mercury, Jupiter and Venus cover H6, H7 and H8 from Lagna.',
    (c) => [6, 7, 8].every((n) => c.at(n, good).length === 1) && good,
    'Managing different interests may become a useful leadership skill.',
    'Settling other people’s disagreements can leave less time for personal work.',
  ),
  royal(1)(
    'Raja · angular strength',
    'At least three of the seven classical planets occupy angles in their own or exaltation signs.',
    (c) => {
      const ids = classical.filter((i) => c.angle(i) && c.strong(i));
      return ids.length >= 3 && ids;
    },
    'Several visible strengths can support a role with broad responsibility.',
    'Strong performance in several areas can make it hard to set priorities.',
  ),
  royal(6)(
    'Raja · Vargottama ninth lord',
    'The Lagna lord is angular and the ninth lord occupies the same sign in natal D1 and D9.',
    (c) => {
      const a = c.ruler(1),
        b = c.ruler(9);
      return (
        c.angle(a) && signOf(c.natal.longitudes[b]) === signOf(divide(c.natal.longitudes[b], 'D9')) && [a, b]
      );
    },
    'A clear direction can help put learning to use in a visible role.',
    'A conviction about the right path can become difficult to revise.',
  ),
  royal(8)(
    'Raja · Venus in H2',
    'The Lagna lord is in its own or exaltation sign in H2 with Venus. The sign is neither a fall nor an enemy sign for Venus.',
    (c) => {
      const i = c.ruler(1);
      return (
        i !== 5 &&
        c.strong(i) &&
        c.h[i] === 2 &&
        c.h[5] === 2 &&
        c.s[5] !== 5 &&
        natural(5, lords[c.s[5]]) >= 0 && [i, 5]
      );
    },
    'A measured voice can support the stewardship of shared resources.',
    'A desire to keep everyone comfortable can make a firm decision difficult.',
  ),
  royal(9)(
    'Raja · Mars rising',
    'Mars rises in Aries, Leo or Sagittarius and receives a full aspect from a natural friend.',
    (c) => c.asc % 4 === 0 && c.h[2] === 1 && !!friendlyAspects(c, 2).length && [2, ...friendlyAspects(c, 2)],
    'Courage may be easier to direct toward a common purpose.',
    'Encouragement from allies can lead to moving too quickly.',
  ),
  royal(20)(
    'Raja · Venus and Jupiter',
    'Jupiter fully aspects Venus by the fifth, seventh or ninth sign.',
    (c) => c.sees(4, 5) && [4, 5],
    'Advice and diplomacy can make negotiations more productive.',
    'Agreement on values can conceal differences over details.',
  ),
  royal(20)(
    'Raja · Mercury and Jupiter',
    'Jupiter fully aspects Mercury by the fifth, seventh or ninth sign.',
    (c) => c.sees(4, 3) && [4, 3],
    'Broad knowledge can support precise explanations.',
    'A convincing explanation can sound more certain than the evidence allows.',
  ),
  royal(20)(
    'Raja · Moon sign ruler',
    'The ruler of the Moon sign is angular in an own or exaltation sign.',
    (c) => {
      const i = lords[c.s[1]];
      return c.angle(i) && c.strong(i) && [1, i];
    },
    'A dependable routine can give others confidence in a leader.',
    'Familiar ways of working can feel safer than necessary.',
  ),
  royal(21)(
    'Raja · friendly aspect',
    'An exalted classical planet receives a full aspect from one of its natural friends.',
    (c) => {
      const ids = classical.flatMap((i) =>
        c.s[i] === exalted[i] && friendlyAspects(c, i).length ? [i, ...friendlyAspects(c, i)] : [],
      );
      return !!ids.length && ids;
    },
    'Support from a trusted colleague may make a talent easier to share.',
    'A favourable audience can make critical feedback harder to hear.',
  ),
  royal(24)(
    'Raja · three growth houses',
    'The Sun, Mars and Saturn fill the third, sixth and eleventh signs counted from the ruler of the Moon sign.',
    (c) => {
      const i = lords[c.s[1]];
      return [3, 6, 11].every((n) => tough.some((j) => house(c.s[j], c.s[i]) === n)) && [1, i, ...tough];
    },
    'Persistence may turn competition into a source of experience.',
    'Continuing to compete after a problem is solved can strain a team.',
  ),
  royal(25)(
    'Akhanda Samrajya',
    'Jupiter rules H2, H5 or H11. At least one lord of H2, H9 or H11 is angular from the Moon.',
    (c) => {
      const ids = [2, 9, 11].map(c.ruler).filter((i) => angular(c.s[i], c.s[1]));
      return [2, 5, 11].some((n) => c.ruler(n) === 4) && ids.length > 0 && [1, 4, ...ids];
    },
    'Long-term support can help sustain a venture across several phases.',
    'Assuming that support will always continue can weaken contingency planning.',
  ),
];
