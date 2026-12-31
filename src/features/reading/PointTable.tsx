import './analysis.css';
import { useState } from 'react';
import { bindus } from '../../astrology/analysis';
import { house, signOf } from '../../astrology/placements';
import { planets, type Sky } from '../../astrology/sky';
import { ScrollRegion } from '../../components/ScrollRegion';
import { Reductions } from './Strengths';
import { ScoreBar } from './ScoreBar';

export function PointTable({ data }: { data: Sky }) {
  const [detail, select] = useState<{ sign: string; planet: number }>();
  const [order, set] = useState<'House' | 'Sign'>('House');
  const lagna = signOf(data.asc);
  const rows = bindus(data).map((row, index) => ({
    ...row,
    house: house(index, lagna),
    occupants: planets.filter((_, i) => signOf(data.longitudes[i]) === index),
  }));
  const mean = rows.reduce((sum, row) => sum + row.total, 0) / rows.length;
  const highest = Math.max(...rows.map((row) => row.total));
  const lowest = Math.min(...rows.map((row) => row.total));
  const names = (value: number) =>
    rows
      .filter((row) => row.total === value)
      .map((row) => row.sign)
      .join(', ');
  if (order === 'House') rows.sort((a, b) => a.house - b.house);
  return (
    <section className="panel report point-table">
      <div className="row">
        <h2 tabIndex={-1} id="bindus">
          Ashtakavarga
        </h2>
        <fieldset className="segments" aria-label="Ashtakavarga order">
          {(['House', 'Sign'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={order === value} onClick={() => set(value)}>
              {value}
            </button>
          ))}
        </fieldset>
      </div>
      <p>
        <strong>Highest</strong> · {names(highest)} ({highest})<br />
        <strong>Lowest</strong> · {names(lowest)} ({lowest})
      </p>
      <p>
        Each sign total (SAV) adds seven planet scores before reductions. The tick marks the average of{' '}
        {mean.toFixed(1)} points. Tap any planet score (BAV) to see its contributors.
      </p>
      <ScrollRegion label="Ashtakavarga scores" className="matrix bindu-grid">
        <table>
          <thead>
            <tr>
              <th>Sign · house</th>
              <th>SAV</th>
              <th>Planet scores · BAV</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const selected = detail?.sign === row.sign ? detail.planet : undefined;
              return (
                <tr key={row.sign}>
                  <th scope="row">
                    <strong>
                      {row.sign} · H{row.house}
                    </strong>
                    <span>
                      {[...(row.house === 1 ? ['Lagna'] : []), ...row.occupants].join(', ') || 'Unoccupied'}
                    </span>
                  </th>
                  <td className="sav-value">
                    <strong>{row.total}</strong> <span>{row.total > mean ? 'Above' : 'Below'} avg</span>
                    <ScoreBar value={row.total} reference={mean} max={highest + 1} />
                  </td>
                  <td>
                    <div className="bav-scores">
                      {row.points.map((sources, i) => (
                        <button
                          key={planets[i]}
                          type="button"
                          aria-pressed={selected === i}
                          className={
                            sources.length >= 5
                              ? 'many-points'
                              : sources.length < 3
                                ? 'few-points'
                                : undefined
                          }
                          aria-label={
                            planets[i] +
                            ' in ' +
                            row.sign +
                            ', ' +
                            sources.length +
                            (sources.length === 1 ? ' point' : ' points')
                          }
                          onClick={() => select(selected === i ? undefined : { sign: row.sign, planet: i })}
                        >
                          <span className="full-name">{planets[i]}</span>
                          <span className="short-name">{planets[i].slice(0, 2)}</span>
                          <strong>{sources.length}</strong>
                        </button>
                      ))}
                    </div>
                    {selected !== undefined && (
                      <p role="status">
                        <strong>
                          {planets[selected]} · {row.sign}
                        </strong>{' '}
                        — {row.points[selected].join(', ') || 'No contributors'}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        Each score is out of 8. Shading highlights scores of 0–2 and 5–8. H1 is the rising sign. The names
        under each sign show its occupants. Only the seven classical planets and Lagna contribute points.
      </p>
      <Reductions data={data} />
    </section>
  );
}
