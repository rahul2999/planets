import { DashaOutlook } from './DashaOutlook';
import { useMemo } from 'react';
import { useViewOption } from '../../app/chartReload';
import type { Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import type { Navigate } from '../reading/destinations';
import { houseThemes } from '../reading/houseThemes';
import { highlights, placements } from './placements';
import './predictions.css';

export default function Predictions({ data, go }: { data: Sky; go: Navigate }) {
  const rows = useMemo(() => placements(data), [data]);
  const featured = highlights(rows);
  const [view, choose] = useViewOption('predictionView', 'Standouts');
  const [, setHouse] = useViewOption('profileHouse', 1);
  const shown = view === 'Standouts' ? featured : rows;
  return (
    <section className="predictions" aria-label="Predictions">
      <div className="panel prediction-head">
        <h2>Predictions</h2>
        <p>
          Traditional readings for reflection. The chart cannot establish personality traits or predict events
          with certainty.
        </p>
        <ButtonRow
          label="Prediction view"
          items={['Standouts', 'Dashas', 'All planets'] as const}
          value={view}
          set={choose}
        />
        {view !== 'Dashas' && (
          <details>
            <summary>What makes a placement stand out?</summary>
            <p>
              Read from the original D1 Lagna by whole sign. First-house bodies come first, followed by those
              with more matching clues. A clue highlights a placement for study. It says nothing about how
              rare it is in other charts.
            </p>
            <p>
              Look for the rising ruler, a body within 3° of the Ascendant or another body, three or more
              bodies in a sign, sign dignity, combustion or a repeated D1 and D9 sign. The 3° and three-body
              cutoffs are display choices. A close contact can cross a sign boundary.
            </p>
          </details>
        )}
      </div>
      {view === 'Dashas' ? (
        <DashaOutlook data={data} rows={rows} />
      ) : (
        <div className="prediction-grid">
          {shown.map((p) => (
            <article
              key={p.name}
              className="panel prediction-card"
              aria-label={p.name + ' in house ' + p.home}
            >
              <div className="prediction-label">
                H{p.home} · {houseThemes[p.home - 1]}
              </div>
              <h3>
                {p.name} in {p.longitude}
              </h3>
              <div className="prediction-meta">
                {p.star.name} · Pada {p.star.pada} · {p.star.lord} · D9 {p.d9}
              </div>
              <p>{p.reading}</p>
              <p>
                <strong>Strength</strong> · {p.gift}
              </p>
              <p>
                <strong>Watch for</strong> · {p.risk}
              </p>
              {p.reasons.length > 0 && (
                <div className="prediction-clues">
                  {p.reasons.map((reason) => (
                    <span key={reason}>{reason}</span>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  setHouse(p.home);
                  go({ tab: 'Profile' });
                }}
              >
                Explore house {p.home} →
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
