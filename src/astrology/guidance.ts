import { combinations, debilitationChecks } from './analysis';
import { signs } from './chart';
import { karakas } from './indicators';
import { dignity, house, relative, signOf } from './placements';
import { evidence } from './rules';
import { lords, mansion, planets, position, type Sky } from './sky';
import { yogaSky } from './yogas/division';

export const topics = ['Rahu', 'Ketu', 'Atmakaraka', 'Cancellations'] as const;
export type Topic = (typeof topics)[number];
export function guidance(natal: Sky, id: 'D1' | 'D9', topic: Topic, eight: boolean) {
  const chart = yogaSky(natal, id),
    p = relative(chart),
    asc = signOf(chart.asc);
  const rules = combinations(chart, natal);
  const facts: { title: string; text: string; placements: number[] }[] = [];
  const add = (title: string, text: string, ids: number[]) =>
    facts.push({ title, text, placements: Array.from(new Set(ids)) });
  const ak = karakas(natal, eight)[0];
  const body = topic === 'Rahu' ? 7 : topic === 'Ketu' ? 8 : ak.i;
  const name = planets[body];
  if (topic === 'Cancellations') {
    const tests = debilitationChecks(chart);
    if (!tests.length)
      add(
        'Neecha Bhanga',
        'No classical planet is in its debilitation sign. There is no cancellation to check.',
        [0, 1, 2, 3, 4, 5, 6],
      );
    for (const { planet, checks } of tests) {
      const support = checks.some((c) => c.qualifies);
      add(
        planets[planet] + ' · ' + (support ? 'Cancellation found' : 'No angular support'),
        planets[planet] +
          ' is debilitated in ' +
          signs[p[planet]] +
          '. ' +
          checks
            .map(
              (c, i) =>
                (i ? 'Exaltation' : 'Occupied') +
                ' sign ' +
                signs[c.target] +
                ' is ruled by ' +
                planets[c.lord] +
                ' (H' +
                c.lagna +
                ' from Lagna, H' +
                c.moon +
                ' from Moon). ' +
                (c.qualifies ? 'Qualifies.' : 'Outside the angles.'),
            )
            .join(' '),
        [planet, ...checks.map((c) => c.lord), 1, -1],
      );
    }
    const rule = rules.find(([n]) => n === 'Kemadruma');
    const info = evidence(chart, 'Kemadruma');
    if (info && rule)
      add(
        'Kemadruma · ' + (rule[1] ? 'Matches' : info.checks[0][1] ? 'Cancelled' : 'Companions present'),
        info.checks.map(([label, pass]) => label + ' (' + (pass ? 'yes' : 'no') + ')').join('. ') +
          '. ' +
          info.scope,
        [...info.bodies, -1],
      );
  } else {
    const lord = lords[p[body]],
      h = house(p[body], asc);
    const together = p.flatMap((s, i) => (s === p[body] && i !== body ? [i] : []));
    const same = p[body] === signOf(natal.longitudes[body]);
    add(
      name + ' · ' + signs[p[body]] + ' · H' + h,
      (topic === 'Atmakaraka' && id === 'D9' ? 'Karakamsha is the D9 sign of the natal Atmakaraka. ' : '') +
        name +
        ' occupies house ' +
        h +
        ' from ' +
        signs[asc] +
        '. ' +
        (id === 'D9'
          ? same
            ? 'The D1 sign repeats.'
            : 'The D1 sign was ' + signs[signOf(natal.longitudes[body])] + '.'
          : 'Its star is ruled by ' + mansion(chart.longitudes[body]).lord + '.'),
      [body, -1],
    );
    add(
      'Sign ruler · ' + planets[lord],
      planets[lord] +
        ' occupies ' +
        signs[p[lord]] +
        ' in H' +
        house(p[lord], asc) +
        '. ' +
        (together.length
          ? 'Sharing ' + name + '’s sign · ' + together.map((i) => planets[i]).join(', ') + '.'
          : 'No other planet shares ' + name + '’s sign.'),
      [body, lord, ...together],
    );
    for (const [title, hit, rule, indices] of rules) {
      if (!hit) continue;
      if (body >= 7) {
        const linked = title === 'Guru Chandal' ? [4] : title === 'Grahan combination' ? [0, 1] : [];
        const joined = linked.filter((i) => p[i] === p[body]);
        if (joined.length) add(title, rule, [body, ...joined]);
        if (title === 'Kala Sarpa') add(title, rule, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
      } else if (
        indices?.includes(body) &&
        [
          'Parivartana',
          'Gaja Kesari',
          'Budha Aditya',
          'Chandra Mangala',
          'Neecha Bhanga',
          'Ruchaka',
          'Bhadra',
          'Hamsa',
          'Malavya',
          'Shasha',
        ].includes(title)
      )
        add(title, rule, [...indices, -1, 1]);
    }
  }
  const placements = [...chart.longitudes, chart.asc].map((v, i) => ({
    name: planets[i] ?? 'Lagna',
    position: position(v),
    star: mansion(v),
    house: house(signOf(v), asc),
    dignity: dignity(i, signOf(v)),
  }));
  return { facts, placements, ak };
}
