import { useChartDisplay } from '../charts/names';
import { combinations, conditions, house } from '../../astrology/analysis';
import { yogaSky } from '../../astrology/yogas/division';
import { chartFor } from '../../astrology/varga';
import { displayPositions, planets, type Sky } from '../../astrology/sky';
import { groupOf } from '../../astrology/rules';
import { themes } from './PersonalProfile';
import { useViewOption } from '../../app/chartReload';

export function PairStudy({ first, second }: { first: Sky; second: Sky }) {
  const [division] = useViewOption('division', 'D1');
  const { outer } = useChartDisplay();
  const a = chartFor(displayPositions(first, outer), division),
    b = chartFor(displayPositions(second, outer), division);
  const same = a.bodies
    .filter((body, i) => body.index === b.bodies[i].index)
    .map((body) => body.name + ' in ' + body.sign);
  const yogas = (s: Sky) =>
    combinations(yogaSky(s, division), s)
      .filter(([n, hit]) => hit && groupOf(n) !== 'Dosha checks')
      .map(([n]) => n);
  const other = new Set(yogas(second));
  const shared = yogas(first).filter((n) => other.has(n));
  const overlay = (from: typeof a, to: typeof b, i: number) => {
    const h = house(from.bodies[i].index, to.ascendant);
    return 'H' + h + ' · ' + themes[h - 1];
  };
  const aspects = (from: Sky, to: Sky) => {
    const target = chartFor(to, 'D1');
    const src = chartFor(from, 'D1');
    const rows = conditions(from);
    return [1, 5, 2, 4].map((i) => {
      const h = house(target.bodies[i].index, src.ascendant);
      const names = rows.filter((body) => body.aspects.includes(h)).map((body) => body.name);
      return names.join(', ') || '—';
    });
  };
  const left = aspects(first, second),
    right = aspects(second, first);
  return (
    <section aria-label="Chart connections">
      <h3>Chart connections · {division}</h3>
      <p>
        <strong>Same planet and sign</strong> · {same.join(', ') || 'None'}
      </p>
      <p>
        <strong>Shared {division} Yogas</strong> ·{' '}
        {shared.join(', ') || 'None of the same rules match both charts.'}
      </p>
      <p>
        Each column places one person’s planets in the other person’s whole-sign houses. Switch D1 and D9
        above to compare these themes.
      </p>
      <table className="pair">
        <thead>
          <tr>
            <th>Planet</th>
            <th>First in second</th>
            <th>Second in first</th>
          </tr>
        </thead>
        <tbody>
          {a.bodies.map(({ name: p }, i) => (
            <tr key={p}>
              <th scope="row">{p}</th>
              <td>{overlay(a, b, i)}</td>
              <td>{overlay(b, a, i)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Cross-chart aspects · D1</h3>
      <p>
        Which planets in one chart cast a full aspect to the other person’s Moon, Venus, Mars or Jupiter?
        Includes the special aspects of Mars, Jupiter and Saturn.
      </p>
      <table className="pair">
        <thead>
          <tr>
            <th>Target</th>
            <th>First to second</th>
            <th>Second to first</th>
          </tr>
        </thead>
        <tbody>
          {[1, 5, 2, 4].map((p, i) => (
            <tr key={p}>
              <th scope="row">{planets[p]}</th>
              <td>{left[i]}</td>
              <td>{right[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
