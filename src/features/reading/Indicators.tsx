import { jaimini } from '../../astrology/graha';
import { Graha } from './Graha';
import { ScrollRegion } from '../../components/ScrollRegion';
import { useViewOption } from '../../app/chartReload';
import { signs } from '../../astrology/chart';
import { ArudhaRulers } from './ArudhaRulers';
import { useState } from 'react';
import { type RulerMode, arudhas, karakas, navatara, signAspects } from '../../astrology/indicators';
import { degrees, planets, type Sky } from '../../astrology/sky';

export function Indicators({ data }: { data: Sky }) {
  const [rulers, setRulers] = useState<RulerMode>('Standard');
  const [eight, setEight] = useViewOption('eightKarakas', false);
  const j = jaimini(data, eight);
  return (
    <>
      <section className="panel report">
        <div className="row">
          <h2 tabIndex={-1} id="karakas">
            Chara Karakas
          </h2>
          <fieldset className="segments" aria-label="Karaka scheme">
            {[7, 8].map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={eight === (n === 8)}
                onClick={() => setEight(n === 8)}
              >
                {n} bodies
              </button>
            ))}
          </fieldset>
        </div>
        <p>
          Ranked by degrees within a sign, highest first.{' '}
          {eight ? 'Rahu counts backwards from 30°.' : 'The seven-body scheme combines the parental roles.'}{' '}
          Exact ties are marked.
        </p>
        <ScrollRegion label="Karaka rankings">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Theme</th>
                <th>Planet</th>
                <th>Arc</th>
              </tr>
            </thead>
            <tbody>
              {karakas(data, eight).map((row) => (
                <tr key={row.code}>
                  <th scope="row">
                    {row.code} · {row.name}
                  </th>
                  <td>{row.meaning}</td>
                  <td>{row.planet}</td>
                  <td>
                    {degrees(row.arc)}
                    {row.tied && ' · tie'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <h3 id="jaimini" tabIndex={-1}>
          Jaimini roles
        </h3>
        <p>
          Using {planets[j.ak]} as Atmakaraka and the {eight ? 'eight' : 'seven'}-body ranking above.
          Traditions vary.
        </p>
        <p>
          <strong>Brahma · {planets[j.brahma]}</strong> —{' '}
          {j.alternate
            ? 'Lord or occupant of the eighth from Atmakaraka'
            : 'Eligible lord of the sixth, eighth or twelfth from ' + signs[j.base]}
          {j.candidate !== j.brahma ? ' (substituted for ' + planets[j.candidate] + ')' : ''}.
        </p>
        <p>
          <strong>Rudra · {planets[j.rudra]}</strong> — Comparing the second and eighth lords,{' '}
          {planets[j.pair[0]]} and {planets[j.pair[1]]}.
        </p>
        <p>
          <strong>Maheswara · {planets[j.maheswara]}</strong> —{' '}
          {j.node
            ? 'Venus by the node exception'
            : j.promoted
              ? 'Comparing the eighth and twelfth lords from Atmakaraka'
              : 'Eighth lord from Atmakaraka'}
          .
        </p>
      </section>
      <section className="panel report">
        <h2 tabIndex={-1} id="arudhas">
          Arudha Padas
        </h2>
        <p>AL · Arudha Lagna. UL · Upapada. * · Axis correction.</p>
        <ArudhaRulers mode={rulers} set={setRulers} />
        <ScrollRegion label="Arudha and sign aspects">
          <table>
            <thead>
              <tr>
                <th>Pada</th>
                <th>Sign</th>
                <th>Lord</th>
                <th>Projection</th>
                <th>Sign aspects of house</th>
              </tr>
            </thead>
            <tbody>
              {arudhas(data, rulers).map((row) => (
                <tr key={row.code}>
                  <th scope="row">{row.code}</th>
                  <td>{signs[row.source]}</td>
                  <td>{planets[row.lord]}</td>
                  <td>
                    {signs[row.index]} · H{row.house}
                    {row.adjusted && ' *'}
                  </td>
                  <td>{signAspects(row.source).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <details>
          <summary>How the projection works</summary>
          <p>
            Count the signs from the house to its lord, then go the same distance again. If you land on the
            original axis, use the tenth sign from that result.
          </p>
        </details>
        <Graha data={data} />
      </section>
      <section className="panel report">
        <h2 tabIndex={-1} id="navatara">
          Navatara
        </h2>
        <p>
          Starting at the birth Moon, every ninth Nakshatra belongs to the same Tara. The Timing view shows
          the Tara for your selected day.
        </p>
        <ScrollRegion label="Tara Bala table">
          <table>
            <thead>
              <tr>
                <th>Tara</th>
                <th>1–9</th>
                <th>10–18</th>
                <th>19–27</th>
              </tr>
            </thead>
            <tbody>
              {navatara(data.longitudes[1]).map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {row.group.map((s) => (
                    <td key={s}>{s}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </section>
    </>
  );
}
