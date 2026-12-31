import { useRef, useState } from 'react';
import { planets, day, type Sky } from '../../astrology/sky';
import { children, current, type Period } from '../../astrology/timing';
import { useViewOption } from '../../app/chartReload';
import { calendarFile, saveFile } from '../../downloads/reports';
import { EventChart } from '../explore/EventChart';
import { PeriodBar } from './PeriodTable';
import { duration, extent, scale } from './periodScale';

const names = ['Mahadasha', 'Antardasha', 'Pratyantardasha', 'Sookshma', 'Prana', 'Deha'];
const span = (p: Period) => ({ from: p.start, to: p.end });
export function PeriodBrowser({
  data,
  list,
  selected,
  zone,
}: {
  data: Sky;
  list: Period[];
  selected: number;
  zone: string;
}) {
  const [, setView] = useViewOption('predictionView', 'Standouts');
  const [, setAt] = useViewOption('outlookAt', null);
  const [, go] = useViewOption('destination', { tab: 'Timing' });
  const [cast, display] = useState<number>();
  const [trail, setTrail] = useState<Period[]>([]);
  const [filter, byPlanet] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const active: Period[] = [];
  let running = current(selected, list);
  while (running && active.length < names.length) {
    active.push(running);
    running = current(selected, children(running));
  }
  const level = trail.length - 1;
  const p = trail[level];
  const name = names[level];
  const choices = p ? (level === 5 ? [] : children(p)) : list;
  const frame = extent(choices.map(span));
  const precise = (ms: number) => new Date(ms).toLocaleString('en-GB', { timeZone: zone });
  const until = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const date = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(level >= 1 ? { hour: '2-digit', minute: '2-digit', second: '2-digit' } : {}),
  });
  const jump = (next: Period[]) => {
    setTrail(next);
    display(undefined);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <section className="panel report period-browser">
      <h2 id="vimshottari" tabIndex={-1} ref={heading}>
        Vimshottari Dasha
      </h2>
      <p>
        {Number.isFinite(selected) ? precise(selected) : 'Choose a valid time'} · {zone}
      </p>
      {!!active.length && (
        <fieldset className="active-levels" aria-label="Active periods">
          {active.map((r, i) => (
            <button
              key={names[i]}
              type="button"
              aria-pressed={level === i && p.start === r.start}
              onClick={() => jump(active.slice(0, i + 1))}
            >
              <small>{names[i]}</small>
              <strong>{planets[r.lord]}</strong>
              <PeriodBar span={span(r)} frame={span(r)} at={selected} progress />
              <small>{scale(span(r), span(r), selected)?.elapsed}% elapsed</small>
              <small>To {until.format(r.end)}</small>
            </button>
          ))}
        </fieldset>
      )}
      {p ? (
        <>
          <div className="period-path">
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                byPlanet('');
                jump([]);
              }}
            >
              All periods
            </button>
            {trail.slice(0, -1).map((r, i) => (
              <button
                key={names[i]}
                type="button"
                className="text-btn"
                onClick={() => jump(trail.slice(0, i + 1))}
              >
                › {planets[r.lord]} · {names[i]}
              </button>
            ))}
          </div>
          <h3>
            {planets[p.lord]} · {name} · {duration(span(p))}
          </h3>
          <div className="row period-date">
            <small>
              {precise(p.start)} → {precise(p.end)} · {zone}
            </small>
            {level < 2 &&
              p.end > data.at &&
              p.start < data.at + 120 * (data.settings.year ?? 365.25) * day && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setAt(Math.max(data.at, Math.ceil(p.start)));
                    setView('Dashas');
                    go({ tab: 'Predictions' });
                  }}
                >
                  Read {name}
                </button>
              )}
            <button
              type="button"
              className="text-btn"
              onClick={() => saveFile('planets-' + name + '.ics', calendarFile(p, name), 'text/calendar')}
            >
              Export ICS
            </button>
            <button
              type="button"
              className="text-btn"
              aria-expanded={cast === p.start}
              onClick={() => display(cast === p.start ? undefined : p.start)}
            >
              Period start chart
            </button>
          </div>
          {cast === p.start && <EventChart data={data} at={p.start} duration={p.end - p.start} />}

          {level === 5 && <p>{((p.end - p.start) / 3600000).toFixed(2)} hours</p>}
        </>
      ) : (
        <label>
          Mahadasha lord
          <select value={filter} onChange={(e) => byPlanet(e.target.value)}>
            <option value="">All planets</option>
            {planets.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      {!!choices.length && (
        <>
          <h3>{names[level + 1]}</h3>
          <p className="axis-caption">
            Bars show each period’s place in {p ? 'the selected ' + name : 'the full sequence'}. The vertical
            line marks the selected time when in range.
          </p>
          <fieldset className="periods" aria-label={names[level + 1] + ' periods'}>
            {choices
              .filter((r) => p || !filter || planets[r.lord] === filter)
              .map((r) => {
                const row = span(r);
                const elapsed = scale(row, frame, selected)?.elapsed;
                return (
                  <button
                    className="period-pick"
                    type="button"
                    key={r.start}
                    aria-current={elapsed !== undefined ? 'time' : undefined}
                    onClick={() => jump([...trail, r])}
                  >
                    <span className="period-name">
                      <strong>{planets[r.lord]}</strong>
                      <small>
                        {duration(row)}
                        {elapsed !== undefined ? ' · ' + elapsed + '% elapsed' : ''}
                      </small>
                    </span>
                    <PeriodBar span={row} frame={frame} at={selected} />
                    <span className="period-range">
                      <span>{date.format(r.start)}</span>
                      <span>→ {date.format(r.end)}</span>
                    </span>
                  </button>
                );
              })}
          </fieldset>
        </>
      )}
      <p>
        Pick a period to see its subdivisions. The clock uses {zone} and {data.settings.year ?? 365.25} days
        per year. First and last periods may extend beyond the 120-year window.
      </p>
    </section>
  );
}
