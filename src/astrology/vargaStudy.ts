import { amsa } from './amsa';
import { dignity, house, signOf } from './placements';
import { type Division, vargas } from './divisions';
import { lords, planets, type Sky } from './sky';
import { moola } from './strength';
import { weights } from './measures';
import { relations, type Basis } from './study';
import { relationship } from './relationships';
import { mapping, project } from './customVarga';

export function dignityMatrix(s: Sky, basis: Basis, natal: boolean) {
  return vargas.map((id) => {
    const chart = project(s, mapping(id));
    const cells = chart.longitudes.map((v, i) => {
      const sign = signOf(v),
        lord = lords[sign];
      const label =
        i >= 7
          ? 'Node'
          : moola(i, v)
            ? 'Moolatrikona'
            : dignity(i, sign) || relations[relationship(natal ? s : chart, i, lord)[basis] + 2];
      const ruler = id in weights ? amsa(s.longitudes[i], id as keyof typeof weights) : undefined;
      return { id, sign, label, ruler, lord: planets[lord], i };
    });
    return { id, cells };
  });
}
export function transpose(s: Sky, id: Division | Sky, reference: 'D1' | 'Amsha') {
  const other = typeof id === 'string' ? project(s, mapping(id)) : id;
  const [base, moved] = reference === 'D1' ? [s, other] : [other, s];
  const origin = signOf(base.asc);
  const rows = [moved.asc, ...moved.longitudes].map((v, i) => {
    const sign = signOf(v);
    const occupants = base.longitudes.flatMap((x, j) => (signOf(x) === sign ? [planets[j]] : []));
    return { name: i ? planets[i - 1] : 'Lagna', sign, house: house(sign, origin), occupants };
  });
  return { rows, origin, chart: { ...moved, asc: base.asc } };
}
