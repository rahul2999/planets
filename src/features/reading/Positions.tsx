import { ScrollRegion } from '../../components/ScrollRegion';
import { useState } from 'react';
import { signs } from '../../astrology/chart';
import { options, divisions } from '../../astrology/divisions';
import { karakas } from '../../astrology/indicators';
import { lords, mansion, norm, planets, position, type Sky } from '../../astrology/sky';
import { chartFor } from '../../astrology/varga';
import { dignity } from '../../astrology/analysis';
import { positionsCSV, saveFile } from '../../downloads/reports';

const sanskrit = ['Surya', 'Chandra', 'Mangala', 'Budha', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'];

export function Details({ data }: { data: Sky }) {
  const [sort, setSort] = useState('Planet');
  const [traditional, setTraditional] = useState(false);
  const roles = karakas(data);
  const names = traditional ? sanskrit : planets;
  const rows = chartFor(data, 'D1').bodies.map((body, i) => {
    const v = data.longitudes[i];
    return { body, i, v, star: mansion(v), k: roles.find((row) => row.i === i) };
  });
  if (sort === 'House') rows.sort((a, b) => a.body.house - b.body.house || a.v - b.v);
  if (sort === 'Longitude') rows.sort((a, b) => a.v - b.v);
  if (sort === 'Karaka') rows.sort((a, b) => (b.k?.arc ?? -1) - (a.k?.arc ?? -1));
  return (
    <>
      <section className="panel report">
        <div className="row">
          <h2>Planetary positions</h2>
          <button
            type="button"
            className="text-btn"
            onClick={() => saveFile('planets.csv', positionsCSV(data), 'text/csv')}
          >
            Export CSV
          </button>
        </div>
        <div className="row">
          <fieldset className="segments" aria-label="Sort by">
            {['Planet', 'House', 'Longitude', 'Karaka'].map((key) => (
              <button type="button" key={key} aria-pressed={sort === key} onClick={() => setSort(key)}>
                {key}
              </button>
            ))}
          </fieldset>
          <label className="check">
            <input type="checkbox" checked={traditional} onChange={(e) => setTraditional(e.target.checked)} />
            Sanskrit names
          </label>
        </div>
        <p>
          Ascendant · {position(data.asc)} · {mansion(data.asc).name}, Pada {mansion(data.asc).pada}. Scroll
          across for motion, coordinates and lords.
        </p>
        <ScrollRegion label="Planetary details">
          <table>
            <thead>
              <tr>
                {[
                  'Planet',
                  'Sign and degree',
                  'House',
                  'Star · Pada',
                  'Star lord',
                  'Sign lord',
                  'Karaka',
                  'Speed °/day',
                  'Longitude',
                  'Latitude',
                  'Declination',
                  'Tropical',
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ body, i, v, star, k }) => (
                <tr key={i}>
                  <th scope="row">
                    {names[i]}
                    {body.retrograde && ' ℞'}
                  </th>
                  <td>{position(v)}</td>
                  <td>{body.house}</td>
                  <td>
                    {star.name} · {star.pada}
                  </td>
                  <td>{names[planets.indexOf(star.lord)]}</td>
                  <td>{names[lords[body.index]]}</td>
                  <td>
                    {k?.code ?? '—'}
                    {k?.tied && ' · tie'}
                  </td>
                  <td>{data.speed[i].toFixed(4)}</td>
                  <td>{v.toFixed(5)}°</td>
                  <td>{data.latitudes[i].toFixed(3)}°</td>
                  <td>{data.declination[i].toFixed(3)}°</td>
                  <td>{position(norm(v + data.offset))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <p>℞ means retrograde. Karaka ranks use seven planets. See Analysis for both schemes.</p>
      </section>
      <section className="panel report">
        <h2>All divisions</h2>
        <p>
          Exalted, debilitated and own signs are marked below. D30 uses unequal parts. D60 counts from the
          natal sign.
        </p>
        <ScrollRegion label="Divisional signs">
          <table>
            <thead>
              <tr>
                <th>Chart</th>
                <th>Lagna</th>
                {names.map((p) => (
                  <th key={p}>{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {options
                .filter((id) => id.startsWith('D'))
                .map((id) => {
                  const chart = chartFor(data, id);
                  return (
                    <tr key={id}>
                      <th scope="row" title={divisions[id][0]}>
                        {id}
                      </th>
                      <td>{signs[chart.ascendant]}</td>
                      {chart.bodies.map((b, i) => (
                        <td key={b.name}>
                          {b.sign}
                          <small>{dignity(i, b.index)}</small>
                        </td>
                      ))}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </ScrollRegion>
      </section>
    </>
  );
}
