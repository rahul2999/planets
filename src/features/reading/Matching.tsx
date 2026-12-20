import { useViewOption } from '../../app/chartReload';
import { matching } from '../../astrology/matching';
import type { Sky } from '../../astrology/sky';
import { saveFile } from '../../downloads/reports';

export function Matching({ first, second }: { first: Sky; second: Sky }) {
  const [swap, setSwap] = useViewOption('swap', false);
  const [tamil, setTamil] = useViewOption('tamil', false);
  const [x, y] = swap ? [second, first] : [first, second];
  const { a, b, rows, total, exceptions, tamil: checks } = matching(x.longitudes[1], y.longitudes[1]);
  const order = swap ? 'Second chart → First chart' : 'First chart → Second chart';
  const rule =
    'A is the traditional bride row, B the groom column. Swap roles to check both directions. Rules differ by school. No relationship verdict is implied.';
  const title = 'Ashtakoota · ' + total + ' / 36';
  const pair = a.name + ' ' + a.pada + ' → ' + b.name + ' ' + b.pada;
  const exportText = () =>
    saveFile(
      'planets-matching.txt',
      [
        'Planets · ' + first.settings.zodiac,
        order,
        pair,
        rule,
        '',
        title,
        ...rows.map(([name, v, why, how], i) => name + ' ' + v + '/' + (i + 1) + ' · ' + why + ' · ' + how),
        ...exceptions,
        '',
        'Tamil Porutham',
        ...checks.map(([name, hit, why]) => name + ' · ' + (hit ? 'Met' : 'Not met') + ' · ' + why),
      ].join('\n'),
      'text/plain;charset=utf-8',
    );
  return (
    <>
      <div className="row">
        <h3>{title}</h3>
        <button type="button" className="text-btn" onClick={exportText}>
          Export matching report
        </button>
      </div>
      <div className="row">
        <strong>D1 Moon · {pair}</strong>
        <button type="button" className="text-btn" aria-pressed={swap} onClick={() => setSwap(!swap)}>
          Swap roles
        </button>
      </div>
      <p>
        {order}. {rule}
      </p>
      <fieldset className="segments" aria-label="Matching tradition">
        {['Ashtakoota', 'Tamil Porutham'].map((name, i) => (
          <button key={name} type="button" aria-pressed={tamil === Boolean(i)} onClick={() => setTamil(!!i)}>
            {name}
          </button>
        ))}
      </fieldset>
      {tamil ? (
        <>
          <p>
            Ten separate Tamil checks. Counts start at A and include both endpoints. These do not change the
            northern score.
          </p>
          <dl>
            {checks.map(([name, hit, why]) => (
              <div key={name}>
                <dt>
                  {name} · {hit ? 'Met' : 'Not met'}
                </dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <>
          <p>
            North Indian raw points · Muhurta Chintamani, four Vashya classes. Select a factor for its rule.
          </p>
          <table className="pair">
            <thead>
              <tr>
                <th>Factor</th>
                <th>A · B</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, v, why, how], i) => (
                <tr key={name}>
                  <th scope="row">
                    <details>
                      <summary>{name}</summary>
                      {how}
                    </details>
                  </th>
                  <td>{why}</td>
                  <td>
                    {v} / {i + 1}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Exceptions leave the raw points unchanged.{' '}
            {exceptions.join(' ') || 'No shared-star, ruler or Pada exception found.'}
          </p>
        </>
      )}
    </>
  );
}
