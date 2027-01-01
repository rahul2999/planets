import { useChartDisplay } from '../charts/names';
import { useViewOption } from '../../app/chartReload';
import { conditions, dignity } from '../../astrology/analysis';
import { displayPositions, lords, mansion, planets, type Sky } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { chartFor } from '../../astrology/varga';
import { ButtonRow } from '../../components/ButtonRow';

export const themes = [
  'Identity and direction',
  'Family and resources',
  'Skills and initiative',
  'Home and roots',
  'Learning and creativity',
  'Service and obstacles',
  'Partnership and agreements',
  'Change and shared resources',
  'Beliefs and travel',
  'Work and public roles',
  'Friends and goals',
  'Rest and expenses',
];

export function PersonalProfile({ data }: { data: Sky }) {
  const [n, pick] = useViewOption('profileHouse', 1);
  const d1 = chartFor(displayPositions(data, useChartDisplay().outer), 'D1'),
    d9 = chartFor(data, 'D9');
  const sign = (d1.ascendant + n - 1) % 12;
  const ruler = lords[sign],
    body = d1.bodies[ruler],
    info = conditions(data);
  const star = mansion(data.longitudes[ruler]);
  const occupants = d1.bodies.filter((p) => p.house === n).map((p) => p.name);
  const aspects = info.filter((p) => p.aspects.includes(n)).map((p) => p.name);
  const lordAspects = info.filter((p) => p.aspects.includes(body.house)).map((p) => p.name);
  const joined = info[ruler].conjunction;
  return (
    <section className="panel report profile" aria-label="Personal profile">
      <h2>Personal profile</h2>
      <p>
        Read each house from the original D1 Lagna. Its ruler connects that house’s themes with the place
        where the ruler sits.
      </p>
      <ButtonRow
        caption
        label="House to study"
        items={themes.map((_, i) => String(i + 1))}
        value={String(n)}
        set={(v) => pick(Number(v))}
        display={(v) => 'H' + v}
      />
      <h3>
        H{n} · {themes[n - 1]} · {signs[sign]}
      </h3>
      <p>
        {body.name} rules this house and occupies {body.sign} in H{body.house}.{' '}
        {n === body.house
          ? 'Its ruler stays in its own house.'
          : 'Read this alongside ' + themes[body.house - 1].toLowerCase() + '.'}
      </p>
      <dl>
        {[
          ['Occupants', occupants.join(', ') || 'Empty house. Follow the ruler and aspects.'],
          ['Planets aspecting H' + n, aspects.join(', ') || 'None under full planetary aspects'],
          [
            body.name + ' in D1',
            body.position + ' · ' + star.name + ' Pada ' + star.pada + ' · ' + star.lord,
          ],
          [
            'Condition',
            [
              dignity(ruler, body.index) || 'Other sign',
              info[ruler].combust ? 'Combust' : '',
              body.retrograde ? 'Retrograde' : '',
            ]
              .filter(Boolean)
              .join(' · '),
          ],
          ['With ' + body.name, joined.join(', ') || 'No conjunction by sign'],
          ['Aspecting ' + body.name, lordAspects.join(', ') || 'None'],
          [
            'D9 placement',
            d9.bodies[ruler].sign +
              ' · H' +
              d9.bodies[ruler].house +
              (info[ruler].vargottama ? ' · Vargottama' : ''),
          ],
        ].map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3>Follow the sign rulers</h3>
      <p>Starting at {planets[ruler]}, follow the ruler of each occupied sign until a planet repeats.</p>
      <p>
        <strong>
          {rulerChain(data, ruler)
            .map((i) => planets[i])
            .join(' → ')}
        </strong>
      </p>
      <p>
        Full aspects use the seven classical planets. House themes are traditional associations, not
        predictions.
      </p>
    </section>
  );
}

export function rulerChain(data: Sky, first: number) {
  const chain: number[] = [];
  let p = first;
  while (!chain.includes(p)) {
    chain.push(p);
    p = lords[Math.floor(data.longitudes[p] / 30)];
  }
  return [...chain, p];
}
