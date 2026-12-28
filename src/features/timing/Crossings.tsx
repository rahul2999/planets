import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { stars, type Sky } from '../../astrology/sky';
import type { Crossing } from '../../astrology/crossings';
import { localClock } from '../../locations/step';
import { utcLabel } from '../../locations/time';

export function Crossings({
  start,
  days,
  planet,
  data,
  zone,
  inspect,
}: {
  start: number;
  days: number;
  planet: string;
  data: Sky;
  zone: string;
  inspect: (at: number) => void;
}) {
  const [rows, show] = useState<Crossing[]>();
  const [failed, fail] = useState(false);
  const [star, select] = useState('');
  const [quarter, pick] = useState('Any');
  const [limit, more] = useState(50);
  useEffect(() => {
    show(undefined);
    fail(false);
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      try {
        worker = new Worker(new URL('../../workers/crossings.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (e: MessageEvent<Crossing[]>) => {
          show(e.data);
          worker?.terminate();
        };
        worker.onerror = () => fail(true);
        worker.postMessage({ start, days, planet, settings: data.settings });
      } catch {
        fail(true);
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [start, days, planet, data]);
  const filtered = rows?.filter(
    (r) => (!star || star === r.star) && (quarter === 'Any' || +quarter === r.pada),
  );
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return (
    <>
      <div className="fields">
        <label>
          Entering Nakshatra
          <select
            value={star}
            onChange={(e) => {
              select(e.target.value);
              more(50);
            }}
          >
            <option value="">All Nakshatras</option>
            {stars.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <ButtonRow
          label="Entering Pada"
          caption
          items={['Any', '1', '2', '3', '4']}
          value={quarter}
          set={(q) => {
            pick(q);
            more(50);
          }}
        />
      </div>
      <p>Each Nakshatra has four Padas of 3°20′. The arrow points to the new Pada.</p>
      {failed ? (
        <p role="alert">Could not calculate crossings. Please retry.</p>
      ) : !filtered ? (
        <p role="status">Finding crossings…</p>
      ) : (
        <>
          <p role="status">
            {filtered.length} crossings · Estimated times. Brief reversals between samples can be missed.
          </p>
          <section className="event-list" aria-label="Transit crossings">
            {filtered.slice(0, limit).map((row) => {
              const { date, time } = localClock(row.at, zone);
              return (
                <button
                  type="button"
                  key={[row.at, row.body, row.label].join('/')}
                  disabled={date > '2100-12-31'}
                  onClick={() => inspect(row.at)}
                >
                  <span>
                    {row.body} · {row.label}
                  </span>
                  <small>
                    {format.format(row.at)} · {utcLabel(date, time, Math.floor(row.at / 1000) * 1000)}
                  </small>
                </button>
              );
            })}
            {filtered.length > limit && (
              <button type="button" onClick={() => more(limit + 50)}>
                Show more crossings
              </button>
            )}
          </section>
        </>
      )}
    </>
  );
}
