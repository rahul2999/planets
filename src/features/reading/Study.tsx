import { sections } from './destinations';
import { Relationships } from './Relationships';
import { Strengths, Reductions } from './Strengths';
import { ScrollRegion } from '../../components/ScrollRegion';
import { useState } from 'react';
import { Indicators } from './Indicators';
import { Rules } from './Rules';
import { bindus, combinations, conditions } from '../../astrology/analysis';
import { planets, type Sky } from '../../astrology/sky';

export function Study({ data }: { data: Sky }) {
  const rows = conditions(data);

  const rules = combinations(data);
  const count = rules.filter(([, hit]) => hit).length;
  return (
    <>
      <div className="row no-print">
        <button
          type="button"
          className="text-btn rule-jump"
          onClick={() => {
            const heading = document.getElementById('yoga-title');
            heading?.focus({ preventScroll: true });
            heading?.scrollIntoView({ block: 'start' });
          }}
        >
          Yogas and Doshas · {count} {count === 1 ? 'match' : 'matches'} ↓
        </button>
        <select
          className="section-jump"
          aria-label="Jump to analysis"
          value=""
          onChange={(e) => {
            const el = document.getElementById(e.target.value);
            el?.focus({ preventScroll: true });
            el?.scrollIntoView();
          }}
        >
          <option value="">Jump to…</option>
          {sections.Analysis.map(([id, title]) => (
            <option key={id} value={id}>
              {'Go to ' + title}
            </option>
          ))}
        </select>
      </div>
      <div className="study">
        <Strengths data={data} />
        <section className="panel report">
          <h2 tabIndex={-1} id="aspects">
            Planetary relationships
          </h2>
          <p>
            Houses count from Lagna. The last two columns show exaltation strength and natural strength, each
            out of 60.
          </p>
          <ScrollRegion label="Planetary aspects">
            <table>
              <thead>
                <tr>
                  <th>Planet</th>
                  <th>Condition</th>
                  <th>Aspects H</th>
                  <th>Aspected by</th>
                  <th>Same sign</th>
                  <th>Uchcha</th>
                  <th>Natural</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">
                      {row.name} · H{row.house}
                    </th>
                    <td>
                      {row.dignity}
                      {row.combust && ' · Combust'}
                      {row.vargottama && ' · Vargottama'}
                    </td>
                    <td>{row.aspects.join(', ')}</td>
                    <td>
                      {rows
                        .filter((r) => r.aspects.includes(row.house))
                        .map((r) => r.name)
                        .join(', ') || '—'}
                    </td>
                    <td>{row.conjunction.join(', ') || '—'}</td>
                    <td>{row.uccha.toFixed(1)}</td>
                    <td>{row.natural.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
          <Relationships data={data} />
        </section>
        <Indicators data={data} />
        <Rules data={data} all={rules} />
        <PointTable data={data} />
      </div>
    </>
  );
}

export function PointTable({ data }: { data: Sky }) {
  const [detail, setDetail] = useState<{ sign: string; planet: string; sources: string[] }>();

  const matrix = bindus(data);
  return (
    <section className="panel report">
      <h2 tabIndex={-1} id="bindus">
        Ashtakavarga
      </h2>
      <p>Unreduced points by sign. Choose a score to see the contributing planets and Lagna.</p>
      <ScrollRegion label="Ashtakavarga scores">
        <table>
          <thead>
            <tr>
              <th>Sign</th>
              <th>Total</th>
              {planets.slice(0, 7).map((p) => (
                <th key={p}>{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row) => (
              <tr key={row.sign}>
                <th scope="row">{row.sign}</th>
                <td>
                  <strong>{row.total}</strong>
                </td>
                {row.points.map((sources, i) => (
                  <td
                    key={planets[i]}
                    className={
                      sources.length >= 5 ? 'many-points' : sources.length < 3 ? 'few-points' : undefined
                    }
                  >
                    <button
                      type="button"
                      aria-pressed={detail?.sign === row.sign && detail.planet === planets[i]}
                      aria-label={planets[i] + ' in ' + row.sign + ', ' + sources.length + ' points'}
                      onClick={() => setDetail({ sign: row.sign, planet: planets[i], sources })}
                    >
                      {sources.length}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <p role="status" hidden={!detail}>
        {detail && (
          <>
            <strong>
              {detail.planet} · {detail.sign}
            </strong>{' '}
            — {detail.sources.join(', ') || 'No contributors'}
          </>
        )}
      </p>
      <Reductions data={data} />
    </section>
  );
}
