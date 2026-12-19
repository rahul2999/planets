import { useEffect, useState } from 'react';
import { planets, type Sky } from '../../astrology/sky';
import type { Transit } from '../../astrology/transits';
import { localDate } from '../../locations/places';
import { dateISO } from '../../astrology/calendar';

interface Results {
  events: Transit[];
  peaks: { body: string; kind: string; at: number }[];
}

export function TransitFinder({
  data,
  start,
  inspect,
}: {
  data: Sky;
  start: number;
  inspect: (at: number) => void;
}) {
  const [results, setResults] = useState<Results>();
  const [error, setError] = useState(false);
  const [planet, setPlanet] = useState('');
  const [kind, setKind] = useState('');
  const zone = data.site.zone;
  useEffect(() => {
    setResults(undefined);
    setError(false);
    try {
      const worker = new Worker(new URL('../../workers/transits.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<Results>) => setResults(e.data);
      worker.onerror = () => setError(true);
      worker.postMessage({ start, settings: data.settings, natal: [...data.longitudes, data.asc] });
      return () => worker.terminate();
    } catch {
      setError(true);
    }
  }, [data, start]);
  const format = (at: number) =>
    new Date(at).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: zone,
    });
  const filtered = results?.events.filter(
    (e) => (!planet || e.body === planet) && (!kind || e.type === kind),
  );
  return (
    <section className="panel report">
      <h2>Transit finder</h2>
      <p>
        Next 31 days from {format(start)} in {zone}. Select an event to see the sky and Dasha at that moment.
      </p>
      <div className="fields">
        <label>
          Transiting planet
          <select value={planet} onChange={(e) => setPlanet(e.target.value)}>
            <option value="">All planets</option>
            {planets.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Event type
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All events</option>
            {['Sign', 'Nakshatra', 'Station', 'Natal contact', 'Lunar phase'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <p role="alert">Transit search is unavailable. Try reloading the site.</p>
      ) : !filtered ? (
        <p role="status">Finding events…</p>
      ) : (
        <>
          <p role="status">
            {filtered.length} events · Times are estimates. Very brief reversals may be missed.
          </p>
          <section className="event-list" aria-label="Upcoming transits">
            {filtered.map((e) => (
              <button
                type="button"
                key={[e.at, e.body, e.type, e.label].join('/')}
                disabled={dateISO(localDate(new Date(e.at), zone)) > '2100-12-31'}
                onClick={() => inspect(e.at)}
              >
                <span>
                  {e.body} · {e.label}
                </span>
                <small>{format(e.at)}</small>
              </button>
            ))}
          </section>
        </>
      )}
      {results && (
        <>
          <h3>Next eclipses worldwide</h3>
          <dl>
            {results.peaks.map((e) => (
              <div key={e.body}>
                <dt>
                  {e.body} · {e.kind}
                </dt>
                <dd>{format(e.at)}</dd>
              </div>
            ))}
          </dl>
          <p>Peak times use the chart’s time zone. Local visibility varies.</p>
        </>
      )}
    </section>
  );
}
