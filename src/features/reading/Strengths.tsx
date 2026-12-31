import { strengthReading } from './scoreReadings';
import { house, signOf } from '../../astrology/placements';
import { houseThemes } from './houseThemes';
import { ScoreBar } from './ScoreBar';
import { ButtonRow } from '../../components/ButtonRow';
import { useState } from 'react';
import { shadbala } from '../../astrology/strength';
import { bhavaBala, measures, reductions } from '../../astrology/measures';
import { signs } from '../../astrology/chart';
import { planets, type Sky } from '../../astrology/sky';
import { ScrollRegion } from '../../components/ScrollRegion';
import { saveFile } from '../../downloads/reports';

const f = (v: number) => v.toFixed(2);
export function Strengths({ data }: { data: Sky }) {
  const [selected, select] = useState(0);
  const rows = shadbala(data);
  if (!rows)
    return (
      <section className="panel report">
        <h2 tabIndex={-1} id="power">
          Shadbala unavailable
        </h2>
        <p>
          Kala Bala needs a local sunrise, sunset and next sunrise. One or more are missing at this latitude
          and date.
        </p>
      </section>
    );
  const r = rows[selected];
  const home = house(signOf(data.longitudes[selected]), signOf(data.asc));
  const labels = [
    'Planet',
    'Rupas',
    'Required',
    'Ratio',
    'Virupas',
    'Sthana',
    'Dig',
    'Kala',
    'Cheshta',
    'Naisargika',
    'Drik',
  ];
  const values = rows.map((x) =>
    [
      x.total / 60,
      x.minimum / 60,
      x.total / x.minimum,
      x.total,
      x.sthana,
      x.dig,
      x.kala,
      x.cheshta,
      x.natural,
      x.drik,
    ].map(f),
  );
  const download = () =>
    saveFile(
      'shadbala.csv',
      [labels.join(','), ...values.map((v, i) => [planets[i], ...v].join(','))].join('\r\n'),
      'text/csv',
    );
  const bhavas = bhavaBala(data, rows);
  const ratios = rows.map((row) => row.total / row.minimum);
  const highest = Math.max(...ratios);
  const max = Math.max(1.25, highest);
  const met = ratios.filter((value) => value >= 1).length;
  const components = ['Position', 'Direction', 'Time', 'Motion', 'Natural', 'Aspects'];
  const balance = (r.total - r.minimum) / 60;
  return (
    <section className="panel report">
      <div className="row">
        <h2 tabIndex={-1} id="power">
          Shadbala
        </h2>
        <button type="button" className="text-btn" onClick={download}>
          Strength CSV
        </button>
      </div>
      <p>
        <strong>
          {met} of {rows.length}
        </strong>{' '}
        {met === 1 ? 'meets' : 'meet'} the minimum. {rows[ratios.indexOf(highest)].name} has the highest
        ratio. The mark on each bar is 100% of that planet’s minimum. Strength describes how strongly a planet
        may express both its gifts and its challenges.
      </p>
      <div className="strength-layout">
        <ScrollRegion label="Shadbala components" className="matrix strength-grid">
          <table>
            <thead>
              <tr>
                <th>Planet</th>
                <th>
                  Rupas <span>/ min</span>
                </th>
                <th>Strength</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x, i) => (
                <tr key={x.name} className={selected === i ? 'selected-house' : ''}>
                  <th scope="row">
                    <button type="button" aria-pressed={i === selected} onClick={() => select(i)}>
                      {x.name}
                    </button>
                  </th>
                  <td>
                    <strong>{values[i][0]}</strong> <span>/ {values[i][1]}</span>
                  </td>
                  <td>
                    <span className="strength-ratio">
                      <strong>{(ratios[i] * 100).toFixed(1)}%</strong> {ratios[i] >= 1 ? 'Met' : 'Below'}
                    </span>
                    <ScoreBar value={ratios[i]} reference={1} max={max} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <div className="strength-readout" aria-live="polite">
          <strong>
            {r.name} ·{' '}
            {balance === 0
              ? 'At minimum'
              : f(Math.abs(balance)) + ' Rupas ' + (balance > 0 ? 'above' : 'below') + ' minimum'}
          </strong>
          <p>{values[selected][3]} Virupas in total · 60 per Rupa</p>
          <div className="six-strengths">
            {components.map((name, i) => (
              <div key={name}>
                <span>{name}</span>
                <strong>{values[selected][i + 4]}</strong>
                <small>{labels[i + 5]}</small>
              </div>
            ))}
          </div>
          <p className="strength-example">
            <strong>
              During {r.name} periods · H{home}
            </strong>{' '}
            · {houseThemes[home - 1]}. {strengthReading(selected, r)}
          </p>
          <p>Choose another planet to compare. Meeting the minimum alone does not make a Dasha favourable.</p>
        </div>
      </div>
      <details>
        <summary>Compare all six strengths in Virupas</summary>
        <ScrollRegion label="All Shadbala values">
          <table>
            <thead>
              <tr>
                {labels.map((l) => (
                  <th key={l}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((x, i) => (
                <tr key={x.name}>
                  <th scope="row">{x.name}</th>
                  {values[i].map((v, j) => (
                    <td key={labels[j + 1]}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </details>
      <details>
        <summary>How these strengths add up · {r.name}</summary>
        <p>
          {r.name} requires {r.minimum} Virupas.
        </p>
        <p>
          Position · {terms(r.parts)}. Seven divisions in D1, D2, D3, D7, D9, D12 and D30 order ·{' '}
          {r.vargas.join(' + ')}.
        </p>
        <p>
          Direction · {f(r.dig * 3)}° from the weakest angle ÷ 3. Natural rank ·{' '}
          {[7, 6, 2, 3, 5, 4, 1][selected]} × 60 ÷ 7.
        </p>
        <p>
          Time · {terms(r.time)}. {r.wars.length ? 'Planetary war with ' + r.wars.join(', ') + '.' : ''}
        </p>
        <p>
          Motion ·{' '}
          {selected === 0
            ? 'Sun uses Ayana'
            : selected === 1
              ? 'Moon uses Paksha'
              : f(r.cheshta * 3) + '° Cheshta Kendra ÷ 3'}
          .
        </p>
        <p>
          Signed aspects · {r.aspects.map((v, i) => planets[i] + ' ' + f(v)).join(' · ')}. Benefic and malefic
          aspects contribute one quarter with opposite signs.
        </p>
        <p>
          Parashari variant with D1 compound relations, sunrise-based hours, a 360-day year and 30-day month
          for lordship, measured declination and northern latitude winning war. Totals use unrounded values.
        </p>
      </details>
      <details>
        <summary>Other planetary strengths and states</summary>
        <p>
          Ishta and Kashta use exaltation and motion capped at 60. Vimshopaka uses sixteen divisions. Harsha
          and Pancha Vargeeya apply Tajika measures to this chart, without calculating a solar return. Rashmi
          shows proportional rays. Avastha follows the five age stages.
        </p>
        <ScrollRegion label="Additional strengths">
          <table>
            <thead>
              <tr>
                {[
                  'Planet',
                  'Ishta',
                  'Kashta',
                  'Vimshopaka /20',
                  'Avastha',
                  'Harsha /20',
                  'Pancha Vargeeya /20',
                  'Rashmi',
                ].map((l) => (
                  <th key={l}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => {
                const m = measures(data, x);
                return (
                  <tr key={x.name}>
                    <th scope="row">{x.name}</th>
                    <td>{f(x.ishta)}</td>
                    <td>{f(x.kashta)}</td>
                    <td>{f(m.vimshopaka)}</td>
                    <td>{m.avastha}</td>
                    <td>{m.harsha}</td>
                    <td>{f(m.pancha)}</td>
                    <td>{f(m.rashmi)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollRegion>
      </details>
      <details>
        <summary>Bhava Bala · twelve houses</summary>
        <p>
          Sripati midpoints. Add lord strength, direction, signed aspects and day or night points.{' '}
          {bhavas.length ? '' : 'The horizon does not yield ordered quadrants here.'}
        </p>
        <ScrollRegion label="House strengths">
          <table>
            <thead>
              <tr>
                {['House', 'Lord', 'Strength', 'Dig', 'Drik', 'Time', 'Virupas'].map((l) => (
                  <th key={l}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bhavas.map((b) => (
                <tr key={b.number}>
                  <th scope="row">{b.number}</th>
                  <td>{b.lord}</td>
                  <td>{f(b.strength)}</td>
                  <td>{b.dig}</td>
                  <td>{f(b.drik)}</td>
                  <td>{b.time}</td>
                  <td>{f(b.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </details>
    </section>
  );
}
function terms(record: Record<string, number>) {
  return Object.entries(record)
    .map(([k, v]) => k + ' ' + f(v))
    .join(' · ');
}
export function Reductions({ data }: { data: Sky }) {
  const [i, set] = useState(0);
  const r = reductions(data)[i];
  return (
    <details>
      <summary>Trikona, Ekadhipatya and Shodhya Pinda</summary>
      <ButtonRow
        caption
        label="Reduce scores for"
        items={planets.slice(0, 7)}
        value={planets[i]}
        set={(n) => set(planets.indexOf(n))}
      />
      <p>
        Subtract the lowest score in each trine, then reduce paired signs of the same ruler according to
        occupancy. Weighted sign and planet totals give Shodhya Pinda.
      </p>
      <strong>
        Rashi {r.rashi} + Graha {r.graha} = {r.pinda}
      </strong>
      <dl>
        {signs.map((name, j) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {r.trine[j]} → {r.final[j]}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
