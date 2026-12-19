import { houses } from '../../astrology/houses';
import { outerPositions } from '../../astrology/sky';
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
  const cusps = houses(data, data.settings.houses);
  const [houseNumber, focus] = useState(1);
  const [outer, show] = useState(false);
  const [columns, columnsOpen] = useState(true);
  const selected = cusps[houseNumber - 1];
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
          <label className="check">
            <input type="checkbox" checked={columns} onChange={() => columnsOpen(!columns)} />
            Coordinates
          </label>
        </div>
        <p>
          Ascendant · {position(data.asc)} · {mansion(data.asc).name}, Pada {mansion(data.asc).pada}. Scroll
          across for motion, coordinates and lords.
        </p>
        <ScrollRegion label="Planetary details" className={columns ? 'matrix' : 'matrix short-table'}>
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
                    {i >= 2 && i < 7 && Math.abs(data.speed[i]) < 0.01 && ' · Stationary'}
                  </th>
                  <td>{position(v)}</td>
                  <td>{cusps.find((h) => h.occupants.includes(i))?.number ?? '—'}</td>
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
        <label className="check">
          <input type="checkbox" checked={outer} onChange={() => show(!outer)} />
          Outer planets
        </label>
        {outer && (
          <dl>
            {outerPositions(data).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      <section className="panel report">
        <h2>Bhava Chalit · {data.settings.houses ?? 'Whole sign'}</h2>
        <p>
          Choose a house to inspect its ruler and occupants. Change house system in chart settings. Equal
          houses center the first house on Lagna. Sripati divides the arcs between four angles into thirds.
        </p>
        {selected ? (
          <>
            <ScrollRegion label="Bhava Chalit">
              <table>
                <thead>
                  <tr>
                    {['House', 'Start', 'Middle', 'End', 'Occupants'].map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cusps.map((h) => (
                    <tr key={h.number}>
                      <th scope="row">
                        <button
                          type="button"
                          aria-pressed={h.number === houseNumber}
                          onClick={() => focus(h.number)}
                        >
                          H{h.number}
                        </button>
                      </th>
                      <td>{position(h.start)}</td>
                      <td>{position(h.center)}</td>
                      <td>{position(h.end)}</td>
                      <td>{h.occupants.map((i) => names[i]).join(', ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
            <p>
              H{houseNumber} · {names[lords[Math.floor(selected.center / 30)]]} rules the midpoint. Occupants
              · {selected.occupants.map((i) => names[i]).join(', ') || 'None'}.
            </p>
          </>
        ) : (
          <p>No ordered quadrants at this latitude. Choose whole signs or equal houses.</p>
        )}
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
