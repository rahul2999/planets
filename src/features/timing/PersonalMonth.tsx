import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { shiftDate } from '../../astrology/calendar';
import { planets, type Sky } from '../../astrology/sky';
import type { personalMonth } from '../../astrology/personalMonth';
import { localClock } from '../../locations/step';

export function PersonalMonth({
  data,
  zone,
  start,
  inspect,
}: {
  data: Sky;
  zone: string;
  start: number;
  inspect: (at: number, title: string) => void;
}) {
  const today = localClock(start, zone).date;
  const [chosen, pick] = useState('');
  const date = chosen || today,
    month = date.slice(0, 7);
  const monthName = new Date(month + '-01').toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  const [kind, filter] = useState('All');
  const [planet, track] = useState('Moon');
  const [days, setDays] = useState<ReturnType<typeof personalMonth>>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    setDays(undefined);
    fail(false);
    let worker: Worker | undefined;
    try {
      worker = new Worker(new URL('../../workers/personalMonth.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => {
        setDays(e.data);
        worker?.terminate();
      };
      worker.onerror = () => fail(true);
      worker.postMessage({ data, zone, month });
    } catch {
      fail(true);
    }
    return () => worker?.terminate();
  }, [data, zone, month]);
  const index = planets.indexOf(planet);
  const rows = days?.map((d) => ({
    ...d,
    events: d.events.filter((e) => kind === 'All' || e.group === kind),
  }));
  const selected = rows?.find((d) => d.date === date);
  const events = rows?.flatMap((d) => d.events) ?? [];
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  });
  const notable = days?.flatMap((d) => d.events) ?? [];
  return (
    <>
      <div className="row">
        <button
          type="button"
          aria-label="−1m · Earlier month"
          disabled={month === '1900-01'}
          onClick={() => pick(shiftDate(date, -1, 'month'))}
        >
          −1m
        </button>
        <label>
          Personal month
          <input
            type="month"
            min="1900-01"
            max="2100-12"
            value={month}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid) pick(e.target.value + '-01');
            }}
          />
        </label>
        <button
          type="button"
          aria-label="+1m · Later month"
          disabled={month === '2100-12'}
          onClick={() => pick(shiftDate(date, 1, 'month'))}
        >
          +1m
        </button>
      </div>
      <ButtonRow
        label="Calendar events"
        items={['All', 'Ingress', 'Natal', 'Eclipse', 'Dasha', 'Conjunction', 'Station', 'Lunar phase']}
        value={kind}
        set={filter}
      />
      <ButtonRow label="Gochar scores" items={planets.slice(0, 7)} value={planet} set={track} />
      {failed ? (
        <p role="alert">Calendar unavailable. Choose a different month or reload.</p>
      ) : !rows ? (
        <p role="status">Calculating your month…</p>
      ) : (
        <>
          <p role="status">
            {events.length} matching events · {notable.filter((e) => e.group === 'Natal').length} natal
            contacts, {notable.filter((e) => e.group === 'Dasha').length} period changes and{' '}
            {notable.filter((e) => e.group === 'Eclipse').length} global eclipses this month.
          </p>
          <p>
            {planet} at noon · {zone}. Each cell shows the day and total birth points (SAV) for the occupied
            sign. A bar marks matching events.
          </p>
          <fieldset className="transit-month" aria-label="Personal calendar">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((x) => (
              <small key={x}>{x}</small>
            ))}
            {rows.map((d, j) => (
              <button
                key={d.date}
                type="button"
                style={!j ? { gridColumnStart: new Date(d.date).getUTCDay() + 1 } : undefined}
                aria-pressed={d.date === date}
                onClick={() => pick(d.date)}
              >
                <strong>
                  {j + 1}
                  <span className="sr-only"> {monthName}</span>
                </strong>
                <small>
                  <span className="sr-only">SAV </span>
                  {d.scores[index]?.sav ?? '—'}
                </small>
                <span className="sr-only">
                  {d.events.length} {d.events.length === 1 ? 'event' : 'events'}
                </span>
                <span style={{ opacity: d.events.length ? 1 : 0 }} />
              </button>
            ))}
          </fieldset>
          {selected && (
            <>
              <h3>
                {date} · {planet}
              </h3>
              {selected.scores[index] ? (
                <p>
                  BAV {selected.scores[index].bav} · SAV {selected.scores[index].sav} ·{' '}
                  {selected.events.length} matching events
                </p>
              ) : (
                <p>No local noon on this date.</p>
              )}
              <section className="event-list" aria-label="Selected day events">
                {selected.events.map((e) => (
                  <button type="button" key={e.at + '/' + e.label} onClick={() => inspect(e.at, e.label)}>
                    <span>{e.label}</span>
                    <small>{formatter.format(e.at)}</small>
                  </button>
                ))}
              </section>
              {!selected.events.length && rows.some((d) => d.events.length > 0) && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() =>
                    pick(
                      (
                        rows.find((d) => d.events.length && d.date > date) ??
                        rows.find((d) => d.events.length)
                      )?.date ?? date,
                    )
                  }
                >
                  Jump to matching day
                </button>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
