import { useMemo } from 'react';
import { useViewOption } from '../../app/chartReload';
import { signs } from '../../astrology/chart';
import type { Sky } from '../../astrology/sky';
import { houseThemes } from '../reading/houseThemes';
import { areaReading, topics, questions } from './areaReading';
import { periodExample } from './readings';
import type { Placement } from './outlook';

export function LifeAreas({ data, rows }: { data: Sky; rows: Placement[] }) {
  const [home, pick] = useViewOption('areaHouse', 10);
  const [fixed, setAt] = useViewOption('outlookAt', null);
  const [, view] = useViewOption('predictionView', 'Standouts');
  const [, profile] = useViewOption('profileHouse', 1);
  const [, go] = useViewOption('destination', { tab: 'Predictions' });
  const reading = useMemo(
    () => areaReading(data, rows, home, fixed ?? Date.now()),
    [data, rows, home, fixed],
  );
  const { ruler, current, upcoming } = reading;
  const { pair } = current;
  const zone = data.site.zone;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const range = (p: typeof current) => fmt.format(p.from) + ' – ' + fmt.format(p.to);
  const example = current.evidence.length
    ? periodExample(home, pair.support.length > 0, pair.friction.length > 0)
    : undefined;
  const open = (t: number | null) => {
    setAt(t);
    view('Dashas');
    requestAnimationFrame(() =>
      document.getElementById('prediction-title')?.scrollIntoView({ block: 'start' }),
    );
  };
  return (
    <>
      <section className="panel prediction-card" aria-label="Life area">
        <fieldset className="topic-options" aria-label="Life topic">
          {topics.map((topic, i) => (
            <button type="button" key={topic} aria-pressed={home === i + 1} onClick={() => pick(i + 1)}>
              {topic}
            </button>
          ))}
        </fieldset>
        <div className="row">
          <h3>{houseThemes[home - 1]}</h3>
          <button
            className="text-btn"
            type="button"
            onClick={() => {
              profile(home);
              go({ tab: 'Profile' });
            }}
          >
            Open H{home} →
          </button>
        </div>
        <div className="prediction-label">
          H{home} · {signs[reading.sign]} · Ruled by {ruler.name}
        </div>
        <p>
          {ruler.name} in H{ruler.home}{' '}
          {ruler.home === home
            ? 'keeps the focus on this house.'
            : 'links this area to ' + houseThemes[ruler.home - 1].toLowerCase() + '.'}
        </p>
        <p>{ruler.reading}</p>
        <div className="prediction-clues">
          {reading.links.map((reason) => (
            <span key={reason}>{reason}</span>
          ))}
        </div>
        <p className="outlook-action">{questions[home - 1]}</p>
      </section>
      <section className="panel prediction-card" aria-label="Period connections">
        <div className="row">
          <div className="prediction-label">
            {reading.atBirth ? 'Birth' : fixed === null ? 'Today' : 'Selected date'} ·{' '}
            {fmt.format(reading.at)} · {zone}
          </div>
          {fixed !== null && (
            <button type="button" className="text-btn" onClick={() => setAt(null)}>
              Now
            </button>
          )}
        </div>
        <h3>
          {pair.major.name} / {pair.minor.name}
        </h3>
        <div className="prediction-meta">{range(current)}</div>
        <p>
          {current.evidence.length
            ? current.evidence.join('. ') + '.'
            : 'Neither period lord directly rules, occupies or aspects H' +
              home +
              '. Other parts of the chart can still matter.'}
        </p>
        {example && (
          <p>
            <strong>One possibility</strong> · {example}
          </p>
        )}
        <button type="button" className="text-btn" onClick={() => open(fixed)}>
          Read outlook or change date →
        </button>
        <h3>Upcoming connections</h3>
        <p>
          Each row brings a new lord linked to H{home}. The label describes the whole period. It cannot tell
          you whether a particular event will happen.
        </p>
        {upcoming.map((p) => (
          <button type="button" className="outlook-row" key={p.from} onClick={() => open(p.from)}>
            <strong>
              {p.pair.major.name} / {p.pair.minor.name}
            </strong>
            <span className="tone" data-tone={p.pair.tone}>
              {p.pair.tone}
            </span>
            <span className="period-link">
              {range(p)}
              <small>{p.evidence.join(' · ')}</small>
            </span>
          </button>
        ))}
        {!upcoming.length && <p>No more matching periods in this 120-year window.</p>}
        <details>
          <summary>Which connections count?</summary>
          <p>
            Use original D1 whole signs. A lord connects if it rules or occupies the house or casts a full
            planetary aspect on it. Rahu and Ketu count by occupancy only. The next three matches include a
            newly linked major lord or a linked subperiod lord. A continuing major lord alone does not repeat.
          </p>
        </details>
      </section>
    </>
  );
}
