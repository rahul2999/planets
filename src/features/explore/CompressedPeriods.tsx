import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { compress, type ScaledPeriod } from '../../astrology/compression';
import { levels } from '../../astrology/dashas';
import { signChoices } from '../../astrology/signSystems';
import type { Sky } from '../../astrology/sky';
import { PeriodVisits } from './PeriodVisits';
import { localDate } from '../../locations/places';
import { dateISO } from '../../astrology/calendar';
import { resolveWall } from '../../locations/time';
import { ButtonRow } from '../../components/ButtonRow';
import { ScrollRegion } from '../../components/ScrollRegion';
import { PeriodBar, PeriodTable } from '../timing/PeriodTable';

interface Props {
  label?: string;
  event: Sky;
  system: string;
  start: number;
  duration: number;
  seed: number;
  entry: (time: number) => ReactNode;
}
function timestampAt(at: number, zone: string) {
  return new Date(at).toLocaleString('en-GB', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
  });
}
function clock(at: number, zone: string) {
  return new Date(at).toLocaleTimeString('en-GB', { timeZone: zone, hourCycle: 'h23' });
}
function localTimes(date: string, time: string, zone: string) {
  try {
    return resolveWall(date, time, zone);
  } catch {
    return [];
  }
}

export function CompressedPeriods(props: Props) {
  const { event, system, start, duration, seed } = props;
  const cycle = compress(event, system, seed, start, duration);
  const [mode, choose] = useState('Browse');
  const zone = event.site.zone;
  const timestamp = (at: number) =>
    new Date(at).toLocaleString('en-GB', { timeZone: zone, hourCycle: 'h23' });
  if (!cycle.major.length) return <p>No positive intervals.</p>;
  return (
    <>
      {!props.label && <p>{cycle.help}</p>}
      <p>
        {timestamp(start)} – {timestamp(start + duration)} · {zone}
      </p>
      <ButtonRow
        label={(props.label ?? system) + ' study'}
        items={['Browse', 'Find by time']}
        value={mode}
        set={choose}
      />
      {mode === 'Find by time' ? (
        <FindPeriod {...props} system={props.label ?? system} cycle={cycle} />
      ) : (
        <Browse key={system + '-' + seed} {...props} system={props.label ?? system} cycle={cycle} />
      )}
    </>
  );
}
type Study = Props & { cycle: ReturnType<typeof compress> };

function FindPeriod({ event, cycle, start, duration, entry, system }: Study) {
  const initial = Math.ceil(start / 1000) * 1000;
  const [zone, setZone] = useState(event.site.zone);
  const [date, setDate] = useState(dateISO(localDate(new Date(initial), zone)));
  const [time, setTime] = useState(clock(initial, zone));
  const [occurrence, pick] = useState('First');
  const [level, select] = useState(levels[0]);
  const [show, toggle] = useState(false);
  const matches = localTimes(date, time, zone);
  const at = matches[occurrence === 'Second' && matches.length > 1 ? 1 : 0];
  const path = cycle.running(at);
  const p = path[levels.indexOf(level)];
  const stamp = (n: number) => timestampAt(n, zone);
  return (
    <>
      <div className="fields">
        <label>
          Lookup date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Lookup time
          <input type="time" step="1" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <label>
          Lookup time zone
          <input value={zone} onChange={(e) => setZone(e.target.value)} />
        </label>
        {matches.length > 1 && (
          <ButtonRow
            caption
            label="Repeated local time"
            items={['First', 'Second']}
            value={occurrence}
            set={pick}
          />
        )}
      </div>
      {!matches.length ? (
        <p role="alert">Check the local time and time zone. A skipped hour has no matching instant.</p>
      ) : !(at >= start && at < start + duration) ? (
        <p role="status">Choose a time in the interval above.</p>
      ) : (
        <>
          <PeriodTable
            title={system + ' at lookup time'}
            at={at}
            nested
            selected={levels.indexOf(level)}
            fmt={stamp}
            select={(i) => select(levels[i])}
            rows={path.map((r, i) => ({ ...r, note: levels[i] }))}
          />
          {path.length > 0 && (
            <PeriodVisits at={at} zone={zone} settings={event.settings} ranges={path.slice(0, 2)} />
          )}
          <ButtonRow
            caption
            label="Inspect entry"
            items={levels.slice(0, path.length)}
            value={level}
            set={select}
          />
          {p && (
            <details onToggle={(e) => toggle(e.currentTarget.open)}>
              <summary>
                Entry chart · {level} · {p.name}
              </summary>
              {p.first < 0 && (
                <p>The opening period was already in progress. Showing the start of this interval.</p>
              )}
              {show && entry(p.from)}
            </details>
          )}
        </>
      )}
    </>
  );
}

function Browse({ cycle, system, event, entry }: Study) {
  const [trail, set] = useState<number[]>([]);
  const [selected, inspect] = useState<number>();
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (selected === undefined) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [selected]);
  const pat = system === 'Patyayini';
  const fmt = (n: number) => timestampAt(n, event.site.zone);
  const path: ScaledPeriod[] = [];
  let rows = cycle.major;
  for (const i of trail) {
    if (!rows[i]) break;
    path.push(rows[i]);
    rows = cycle.inside(rows[i], path.length - 1);
  }
  const depth = path.length;
  const title = pat
    ? 'Patyayini periods'
    : depth
      ? levels[depth] + ' periods'
      : system === 'Mudda'
        ? 'Mudda periods'
        : 'One cycle';
  const splitTime = (at: number) => {
    const [date, time] = fmt(at).split(', ');
    return (
      <>
        {date}
        <span className="period-time"> {time}</span>
      </>
    );
  };
  const period = selected === undefined ? undefined : rows[selected];
  if (!rows.length) return <p>The selected interval is below clock precision.</p>;
  const total = rows[rows.length - 1].to - rows[0].from;
  return (
    <>
      <h3>{[...path.map((p) => p.name), levels[depth]].join(' › ')}</h3>
      {depth > 0 && (
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            set(trail.slice(0, depth - 1));
            inspect(undefined);
          }}
        >
          Up one level
        </button>
      )}
      <p>Choose a period to see its subdivisions or select a start time to cast the entry chart.</p>
      <ScrollRegion label={title} className="matrix period-table">
        <table>
          <thead>
            <tr>
              <th>
                {signChoices.some((s) => s === system) || (system === 'Rasi-Bhukta Vimshottari' && depth > 0)
                  ? 'Sign'
                  : 'Lord'}
              </th>
              <th>Starts</th>
              <th>Ends</th>
              {pat && <th>Share</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.from}>
                <th scope="row">
                  {depth < levels.length - 1 ? (
                    <button
                      type="button"
                      className="text-btn"
                      aria-label={'Inside ' + r.name + (pat ? '' : ' · ' + (i + 1))}
                      onClick={() => {
                        set([...trail.slice(0, depth), i]);
                        inspect(undefined);
                      }}
                    >
                      {r.name}
                    </button>
                  ) : (
                    r.name
                  )}
                  <PeriodBar span={r} frame={{ from: rows[0].from, to: rows[rows.length - 1].to }} />
                </th>
                <td>
                  <button
                    type="button"
                    className="text-btn"
                    aria-expanded={selected === i}
                    onClick={(e) => {
                      trigger.current = e.currentTarget;
                      inspect(selected === i ? undefined : i);
                    }}
                  >
                    {splitTime(r.from)}
                  </button>
                </td>
                <td>{splitTime(r.to)}</td>
                {pat && <td>{(((r.to - r.from) * 100) / total).toFixed(2)}%</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      {period && (
        <>
          <div className="row">
            <h3 ref={heading} tabIndex={-1} className="period-entry">
              Entry chart · {period.name}
            </h3>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                inspect(undefined);
                trigger.current?.focus({ preventScroll: true });
                trigger.current?.scrollIntoView({ block: 'center', inline: 'nearest' });
              }}
            >
              Back to periods
            </button>
          </div>
          {period.first < 0 && (
            <p>The opening period was already in progress. Showing the start of this interval.</p>
          )}
          {entry(period.from)}
        </>
      )}
    </>
  );
}
