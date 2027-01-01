import { useMemo, useState } from 'react';
import { useChartDisplay } from './names';
import { chartBodies } from '../../astrology/chart';
import { displayPositions, planets, position, sky, type Sky } from '../../astrology/sky';
import { current, dasha, children } from '../../astrology/timing';
import { shadbala } from '../../astrology/strength';
import { BirthPanchang } from './BirthSummary';
import type { Panel } from './layout';

function PeriodPanel({ data }: { data: Sky }) {
  const [today] = useState(Date.now);
  const periods = dasha(data.at, data.longitudes[1], data.settings.year);
  const active = today >= data.at && current(today, periods);
  const rows = active ? children(active) : periods;
  return (
    <details className="panel report">
      <summary>Dashas · {active ? planets[active.lord] + ' now' : 'Birth cycle'}</summary>
      <p>{active ? 'Subperiods in the current Mahadasha' : 'Major periods'} · UTC</p>
      <dl>
        {rows.map((r) => (
          <div key={r.start} className={r.start <= today && today < r.end ? 'current' : ''}>
            <dt>{planets[r.lord]}</dt>
            <dd>
              {new Date(r.start).toISOString().slice(0, 10)} – {new Date(r.end).toISOString().slice(0, 10)}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export function ReadingPanels({
  data,
  included,
  selected,
}: {
  data: Sky;
  included: Panel[];
  selected: number;
}) {
  const live = included.includes('Transits');
  const strength = included.includes('Strengths');
  const now = useMemo(() => (live ? sky(Date.now(), data.site, data.settings) : undefined), [data, live]);
  const { outer } = useChartDisplay();
  const birth = displayPositions(data, outer);
  const currentSky = now && displayPositions(now, outer);
  const rows = useMemo(() => (strength ? shadbala(data) : undefined), [data, strength]);
  return (
    <>
      {included.map((p) => {
        if (p === 'Birth Panchang') return <BirthPanchang key={p} data={data} />;
        if (p === 'Dashas') return <PeriodPanel key={p} data={data} />;
        if (p === 'Strengths')
          return (
            <details key={p} className="panel report">
              <summary>Strengths · Rupas / minimum</summary>
              {rows ? (
                <dl>
                  {rows.map((r) => (
                    <div key={r.name}>
                      <dt>{r.name}</dt>
                      <dd>
                        {(r.total / 60).toFixed(2)} / {r.minimum / 60}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Missing solar times.</p>
              )}
            </details>
          );
        const transit = p === 'Transits' && currentSky;
        return (
          <details className="panel report" key={p}>
            <summary>
              {p} · {chartBodies[selected].name} · {position((transit || birth).longitudes[selected])}
            </summary>
            {transit && now && <p>Birth → {new Date(now.at).toLocaleString()}</p>}
            <dl>
              {birth.longitudes.map((angle, i) => (
                <div key={chartBodies[i].name}>
                  <dt>{chartBodies[i].name}</dt>
                  <dd>
                    {position(angle)}
                    {transit ? ' → ' + position(transit.longitudes[i]) : ''}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        );
      })}
    </>
  );
}
