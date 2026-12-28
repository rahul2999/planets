import { PersonalMonth } from './PersonalMonth';
import { Crossings } from './Crossings';
import { ButtonRow } from '../../components/ButtonRow';
import { useEffect, useState } from 'react';
import { planets, type Sky } from '../../astrology/sky';
import type { saturnCycles, retrogrades, Transit } from '../../astrology/transits';
import { localDate } from '../../locations/places';
import { dateISO } from '../../astrology/calendar';

interface Results {
  events: Transit[];
  periods: ReturnType<typeof saturnCycles>;
  retro: ReturnType<typeof retrogrades>;
  peaks: { body: string; kind: string; at: number }[];
}

export function TransitFinder({
  zone,
  data,
  start,
  inspect,
}: {
  zone: string;
  data: Sky;
  start: number;
  inspect: (at: number, title: string) => void;
}) {
  const [results, setResults] = useState<Results>();
  const [error, setError] = useState(false);
  const [days, span] = useState<31 | 90 | 366>(31);
  const [planet, setPlanet] = useState('');
  const [mode, setMode] = useState('Overview');
  const [kind, setKind] = useState('');
  useEffect(() => {
    setResults(undefined);
    setError(false);
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      try {
        worker = new Worker(new URL('../../workers/transits.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (e: MessageEvent<Results>) => setResults(e.data);
        worker.onerror = () => setError(true);
        worker.postMessage({ days, start, settings: data.settings, natal: [...data.longitudes, data.asc] });
      } catch {
        setError(true);
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [data, start, days]);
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
    (e) => (!planet || e.body === planet || e.other === planet) && (!kind || e.type === kind),
  );
  return (
    <section className="panel report">
      <h2 tabIndex={-1} id="transit-finder">
        Transit finder
      </h2>
      {mode !== 'Month' && (
        <p>
          Next {days} days from {format(start)} in {zone}. Select an event to see the sky and Dasha at that
          moment.
        </p>
      )}
      <ButtonRow
        label="Transit search"
        items={['Overview', 'Month', 'Padas', 'Sensitive', 'Conditions', 'Sky Yogas', 'Yogatara']}
        value={mode}
        set={setMode}
      />
      {mode === 'Month' ? (
        <PersonalMonth data={data} zone={zone} start={start} inspect={inspect} />
      ) : (
        <>
          <div className="fields">
            <label>
              Search length
              <select value={days} onChange={(e) => span(+e.target.value as 31 | 90 | 366)}>
                {[31, 90, 366].map((d) => (
                  <option key={d} value={d}>
                    {d} days
                  </option>
                ))}
              </select>
            </label>
            <label>
              Transiting planet
              <select value={planet} onChange={(e) => setPlanet(e.target.value)}>
                <option value="">All planets</option>
                {planets.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            {mode === 'Overview' && (
              <label>
                Event type
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="">All events</option>
                  {['Sign', 'Nakshatra', 'Station', 'Natal contact', 'Lunar phase', 'Conjunction'].map(
                    (t) => (
                      <option key={t}>{t}</option>
                    ),
                  )}
                </select>
              </label>
            )}
          </div>
          {mode !== 'Overview' ? (
            <Crossings
              key={mode}
              mode={mode}
              start={start}
              days={days}
              planet={planet}
              zone={zone}
              data={data}
              inspect={inspect}
            />
          ) : error ? (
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
                    onClick={() => inspect(e.at, e.body + ' · ' + e.label)}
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
        </>
      )}
      {mode === 'Overview' && results && (
        <>
          <details>
            <summary>Retrograde intervals · {results.retro.length}</summary>
            <p>Intervals are clipped to this search window. Dates use {zone}.</p>
            {results.retro.map((r) => (
              <p key={r.name + r.from}>
                <strong>{r.name}</strong> · {format(r.from)} – {format(r.to)}
              </p>
            ))}
          </details>
          <details>
            <summary>Saturn cycles · Sade Sati and Dhaiya</summary>
            <p>
              Up to 31 years from the selected date, through 2100. Count from the birth Moon. Sade Sati spans
              houses 12, 1 and 2. Dhaiya covers 4 and 8, Kantaka the four angles. Select a row to inspect the
              entry. A partial window may start or end within the phase.
            </p>
            <section className="event-list" aria-label="Saturn periods">
              {results.periods.map((r) => (
                <button
                  key={r.from}
                  type="button"
                  onClick={() => inspect(r.from, r.phase + ' · ' + r.sign + (r.partial ? ' · partial' : ''))}
                >
                  <span>
                    {r.phase} · {r.sign}
                    {r.again ? ' · re-entry' : ''}
                    {r.partial ? ' · partial' : ''}
                  </span>
                  <small>
                    {format(r.from)} – {format(r.to)}
                  </small>
                </button>
              ))}
            </section>
          </details>
          <h3>Next eclipses worldwide</h3>
          <dl>
            {results.peaks.map((e) => (
              <div key={e.body}>
                <dt>
                  {e.body} · {e.kind}
                </dt>
                <dd>
                  <button
                    type="button"
                    className="text-btn"
                    disabled={dateISO(localDate(new Date(e.at), zone)) > '2100-12-31'}
                    onClick={() => inspect(e.at, e.body + ' eclipse · ' + e.kind + ' · global peak')}
                  >
                    {format(e.at)}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          <p>Peak times use {zone}. Local visibility varies.</p>
        </>
      )}
    </section>
  );
}
