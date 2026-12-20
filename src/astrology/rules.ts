import { definitionByName } from './yogas/catalogue';
import { house, relative, signOf } from './analysis';
import { difference, planets, type Sky } from './sky';

export function groupOf(name: string) {
  const definition = definitionByName.get(name);
  if (definition) return definition.group;
  if (
    ['Manglik', 'Guru Chandal', 'Grahan combination', 'Shakata', 'Kala Sarpa', 'Pitru', 'Kemadruma'].includes(
      name,
    )
  )
    return 'Dosha checks';
  if (['Gaja Kesari', 'Chandra Mangala', 'Anapha', 'Sunapha', 'Adhi'].includes(name)) return 'Lunar';
  if (['Budha Aditya', 'Ubhayachari'].includes(name)) return 'Solar';
  if (name === 'Parivartana') return 'Exchange';
  if (name === 'Dhana' || name === 'Lakshmi') return 'Dhana';
  if (['Ruchaka', 'Bhadra', 'Hamsa', 'Malavya', 'Shasha'].includes(name)) return 'Mahapurusha';
  if (name.includes('Raja') || name === 'Dharma Karmadhipati') return 'Raja';
  return 'Other Yogas';
}
export function evidence(s: Sky, name: string) {
  const p = relative(s),
    first = signOf(s.asc);
  const h = (i: number) => house(p[i], first);
  const node = (i: number) => p.slice(7).includes(p[i]);
  const companions = p
    .slice(2, 7)
    .flatMap((v, i) => ([1, 2, 12].includes(house(v, p[1])) ? [planets[i + 2]] : []));
  const angles = p
    .slice(2, 7)
    .flatMap((v, i) => ([first, p[1]].some((o) => (v - o) % 3 === 0) ? [planets[i + 2]] : []));
  const axis = s.longitudes.slice(0, 7).map((v) => difference(v, s.longitudes[7]));
  type Evidence = { bodies: number[]; checks: [string, boolean][]; scope: string };
  const all: Record<string, Evidence> = {
    Manglik: {
      bodies: [2],
      checks: [['Mars in the selected houses (observed H' + h(2) + ')', [1, 2, 4, 7, 8, 12].includes(h(2))]],
      scope:
        'This Lagna test includes H2. A Moon or Venus reference and regional sign exemptions would be separate tests.',
    },
    'Guru Chandal': {
      bodies: [4, 7, 8],
      checks: [
        ['Jupiter with Rahu', p[4] === p[7]],
        ['Jupiter with Ketu', p[4] === p[8]],
      ],
      scope: 'Either node counts. This test does not apply an orb or benefic-aspect cancellation.',
    },
    'Grahan combination': {
      bodies: [0, 1, 7, 8],
      checks: [
        ['Sun with a node', node(0)],
        ['Moon with a node', node(1)],
      ],
      scope: 'Either condition counts. A sign conjunction alone does not determine eclipse visibility.',
    },
    Shakata: {
      bodies: [1, 4],
      checks: [
        [
          'Moon sixth or eighth from Jupiter (observed ' + house(p[1], p[4]) + ')',
          [6, 8].includes(house(p[1], p[4])),
        ],
      ],
      scope: 'Only the 6/8 variant is shown. The alternative twelfth position is excluded.',
    },
    'Kala Sarpa': {
      bodies: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      checks: [
        ['All seven on the forward semicircle', axis.every((d) => d > 0)],
        ['All seven on the reverse semicircle', axis.every((d) => d < 0 && d > -180)],
      ],
      scope:
        'Either orientation counts. A planet exactly on the axis is excluded. Rahu and Ketu define the boundary.',
    },
    Pitru: {
      bodies: [0, 7, 8],
      checks: [
        ['Sun with either node', node(0)],
        ['Node in the ninth house', h(7) === 9 || h(8) === 9],
      ],
      scope: 'Either condition counts in this limited node rule. It does not infer events in a family.',
    },
    Kemadruma: {
      bodies: [1, 2, 3, 4, 5, 6],
      checks: [
        ['No Moon companions or neighbours · ' + (companions.join(', ') || 'none'), !companions.length],
        ['No angular cancellation · ' + (angles.join(', ') || 'none'), !angles.length],
      ],
      scope:
        'Both conditions are required. An angular planet from Mars through Saturn, counted from Lagna or the Moon, cancels the pattern.',
    },
  };
  return all[name] as Evidence | undefined;
}
