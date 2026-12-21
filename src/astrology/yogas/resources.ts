import { exalted, signOf } from '../placements';
import { natural } from '../relationships';
import { lords } from '../sky';
import { divide } from '../varga';
import { classical, define, difficult, good, tough, trines, type Chart, type Definition } from './context';

// Use the primary marakas. A lord cannot join or aspect itself.
const marakas = (c: Chart) => [c.ruler(2), c.ruler(7)];
const contacts = (c: Chart, target: number) => marakas(c).filter((i) => c.link(i, target));
const navLord = (x: number) => lords[signOf(divide(x, 'D9'))];
const resource = (number: number) => define('Dhana', 'Vedic Astrology 11.10 (' + number + ') · Daridra');

function exchange(house: 6 | 12): Definition {
  const retreat = house === 12;
  return resource(retreat ? 1 : 2)(
    'Resources · ' + (retreat ? 'Rest and outgoings' : 'Service and obligations'),
    'Lagna and H' +
      house +
      ' lords exchange houses. Each receives a conjunction or full aspect from a distinct H2 or H7 lord.',
    (c) => {
      const a = c.ruler(1),
        b = c.ruler(house);
      if (c.h[a] !== house || c.h[b] !== 1) return false;
      const first = contacts(c, a),
        second = contacts(c, b);
      return first.length > 0 && second.length > 0 && [a, b, ...first, ...second];
    },
    retreat
      ? 'Making room for rest can clarify which commitments matter.'
      : 'A regular routine can make recurring duties easier to share.',
    retreat
      ? 'Quiet time can get squeezed by unplanned expenses.'
      : 'Small obligations may absorb time reserved for personal goals.',
  );
}

export const resources: Definition[] = [
  define('Dhana', 'Vedic Astrology 11.9 · general principle')(
    'Dhana · Exaltation in H2',
    'Moon, Mercury, Jupiter or Venus occupies its exaltation sign in H2.',
    (c) => {
      const ids = [1, ...good].filter((i) => c.h[i] === 2 && c.s[i] === exalted[i]);
      return ids.length > 0 && ids;
    },
    'Careful use of language may help a household agree on priorities.',
    'A valued talent can attract more requests than one person can manage.',
  ),
  exchange(12),
  exchange(6),
  resource(3)(
    'Resources · Ketu and the eighth',
    'Ketu rises or joins the Moon. The Lagna lord occupies H8 and a distinct H2 or H7 lord joins or fully aspects it.',
    (c) => {
      const lord = c.ruler(1),
        links = contacts(c, lord);
      const rising = c.h[8] === 1;
      return (
        (rising || c.together(1, 8)) &&
        c.h[lord] === 8 &&
        links.length > 0 && [8, ...(rising ? [] : [1]), lord, ...links]
      );
    },
    'Stepping back may help separate shared duties from personal ones.',
    'Unclear arrangements may leave a partner guessing about responsibilities.',
  ),
  resource(4)(
    'Resources · Strained second lord',
    'The Lagna lord joins another classical malefic in H6, H8 or H12. The H2 lord is debilitated or in a natural enemy’s sign.',
    (c) => {
      const a = c.ruler(1),
        b = c.ruler(2);
      const others = c.at(c.h[a], tough).filter((i) => i !== a);
      return (
        difficult.includes(c.h[a]) &&
        others.length > 0 &&
        (c.s[b] === (exalted[b] + 6) % 12 || natural(b, lords[c.s[b]]) === -1) && [a, b, ...others]
      );
    },
    'A plain account of needs can make a difficult conversation easier.',
    'A demanding workload can strain domestic routines.',
  ),
  resource(5)(
    'Resources · Trines under pressure',
    'The fifth lord occupies H6 and the ninth lord H12. Each receives a full aspect from an H2 or H7 lord.',
    (c) => {
      const a = c.ruler(5),
        b = c.ruler(9);
      const hits = (i: number) => marakas(c).filter((j) => c.sees(j, i));
      const x = hits(a),
        y = hits(b);
      return c.h[a] === 6 && c.h[b] === 12 && x.length > 0 && y.length > 0 && [a, b, ...x, ...y];
    },
    'A manageable study plan can keep a creative interest alive.',
    'Conflicting obligations may interrupt training or travel.',
  ),
  resource(6)(
    'Resources · A demanding start',
    'A classical malefic rises without the ninth or tenth lord in Lagna. A different H2 or H7 lord joins or fully aspects that malefic.',
    (c) => {
      if ([9, 10].some((h) => c.h[c.ruler(h)] === 1)) return false;
      const hits = c.at(1, tough).flatMap((i) => contacts(c, i).flatMap((j) => [i, j]));
      return hits.length > 0 && hits;
    },
    'Taking stock before agreeing to a task can protect personal time.',
    'A forceful first response may complicate negotiations.',
  ),
  resource(7)(
    'Resources · Linked obligations',
    'Each sign lord of the H6, H8 and H12 rulers occupies H6, H8 or H12 and receives a conjunction or full aspect from a different classical malefic.',
    (c) => {
      const ids = difficult.map(c.ruler),
        hosts = ids.map((i) => lords[c.s[i]]);
      if (!hosts.every((i) => difficult.includes(c.h[i]))) return false;
      const links = hosts.map((i) => tough.filter((j) => c.link(j, i)));
      return links.every((x) => x.length > 0) && [...ids, ...hosts, ...links.flat()];
    },
    'Tracing the source of a recurring duty may reveal where to ask for help.',
    'Several commitments may depend on the same limited resource.',
  ),
  resource(8)(
    'Resources · Moon’s Navamsha lord',
    'The lord of the natal D9 Moon sign occupies H2 or H7 here, or joins a distinct ruler of those houses.',
    (c) => {
      const i = navLord(c.natal.longitudes[1]);
      const links = marakas(c).filter((j) => j !== i && c.together(i, j));
      return ([2, 7].includes(c.h[i]) || links.length > 0) && [1, i, ...links];
    },
    'Recognizing emotional priorities may ease a family decision.',
    'A desire to reassure others may lead to overpromising.',
  ),
  resource(9)(
    'Resources · Two rising lords',
    'Both natal D1 and D9 Lagna lords receive a conjunction or full aspect here from a distinct H2 or H7 lord.',
    (c) => {
      const ids = [lords[signOf(c.natal.asc)], navLord(c.natal.asc)];
      const links = ids.map((i) => contacts(c, i));
      return links.every((x) => x.length > 0) && [...ids, ...links.flat()];
    },
    'Sharing expectations early can support a lasting partnership.',
    'Other people’s priorities can eclipse personal plans.',
  ),
  resource(10)(
    'Resources · Reversed support',
    'Mercury, Jupiter and Venus each occupy H6, H8 or H12. Sun, Mars and Saturn each occupy H1, H5 or H9.',
    (c) =>
      good.every((i) => difficult.includes(c.h[i])) &&
      tough.every((i) => trines.includes(c.h[i])) && [...good, ...tough],
    'Practical support may be especially useful for work behind the scenes.',
    'Pressure to perform can crowd out playful learning.',
  ),
  resource(11)(
    'Resources · Unsupported companion',
    'A classical planet joins a distinct H6, H8 or H12 lord without conjunction or full aspect from a different H1, H5 or H9 lord. This checks the placement only.',
    (c) => {
      const support = trines.map(c.ruler);
      const ids = classical.flatMap((i) =>
        support.some((j) => c.link(j, i))
          ? []
          : difficult
              .map(c.ruler)
              .filter((j) => j !== i && c.together(i, j))
              .flatMap((j) => [i, j]),
      );
      return ids.length > 0 && ids;
    },
    'Finding a trusted collaborator can make a demanding task more manageable.',
    'A joint project may absorb effort without enough guidance.',
  ),
];
