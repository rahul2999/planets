import { useEffect, useState, useMemo } from 'react';
import { points, candidatePeriods, type birthChanges, type Interval } from '../../astrology/birthTimes';
import { sky, planets, type Sky } from '../../astrology/sky';
import { chartFor } from '../../astrology/varga';
import { vargas, type Division } from '../../astrology/divisions';
import { localClock } from '../../locations/step';
import { resolveWall, utcLabel } from '../../locations/time';
import { ButtonRow } from '../../components/ButtonRow';
import { Diagram, Grid } from '../reports/ReportSections';
import { eventInstant, type LifeEvent } from '../birth/birth';

type Props = Interval & { events?: LifeEvent[]; update?: (values: LifeEvent[]) => void };
function label(at: number, zone: string) {
  const { date, time } = localClock(at, zone);
  return date + ' · ' + time + ' ' + utcLabel(date, time, at);
}
function Candidate({
  id,
  data,
  start,
  end,
  pick,
  division,
}: {
  id: string;
  data: Sky;
  start: number;
  end: number;
  pick: (ms: number) => void;
  division: Division;
}) {
  const name = 'Candidate ' + id;
  return (
    <section aria-label={name}>
      <label>
        {name}
        <small>{label(data.at, data.site.zone)}</small>
        <input
          aria-label={name + ' time'}
          type="range"
          min={start}
          max={end}
          step={1000}
          value={data.at}
          aria-valuetext={label(data.at, data.site.zone)}
          onChange={(e) => pick(Number(e.target.value))}
        />
      </label>
      <div className="row">
        {[-1, 1].map((dir) => (
          <button
            type="button"
            className="text-btn"
            key={dir}
            disabled={data.at === (dir < 0 ? start : end)}
            onClick={() => pick(Math.max(start, Math.min(end, data.at + dir * 60000)))}
          >
            {dir < 0 ? '−1 min' : '+1 min'}
          </button>
        ))}
      </div>
      <Diagram data={data} id={division} style="North Indian" />
    </section>
  );
}

function Explorer({ start, end, site, settings, events = [], update }: Props) {
  const [a, setA] = useState(start),
    [b, setB] = useState(end);
  const [division, select] = useState<Division>('D1'),
    [filter, by] = useState('All');
  const [selected, selectEntry] = useState<LifeEvent>();
  const [date, choose] = useState(''),
    [note, write] = useState('');
  const [rows, show] = useState<ReturnType<typeof birthChanges>>(),
    [error, fail] = useState(false);
  useEffect(() => {
    show(undefined);
    fail(false);
    const worker = new Worker(new URL('../../workers/birthTimes.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => show(e.data);
    worker.onerror = () => fail(true);
    worker.postMessage({ start, end, site, settings });
    return () => worker.terminate();
  }, [start, end, site, settings]);
  const pair = useMemo(() => [sky(a, site, settings), sky(b, site, settings)], [a, b, site, settings]);
  const charts = pair.map((s) => chartFor(s, division));
  const displayed = rows?.filter((r) => filter === 'All' || r.point === filter);
  const entry = selected && events.includes(selected) ? selected : undefined;
  const eventDate = entry
    ? eventInstant(entry, site.zone)
    : date
      ? resolveWall(date, '12:00', site.zone)[0]
      : undefined;
  return (
    <>
      <p>
        Compare two possible times in {site.zone}. These charts are hypothetical. Moving a slider leaves the
        recorded birth unchanged.
      </p>
      <ButtonRow label="Candidate division" items={vargas} value={division} set={select} />
      <div className="birth-pair" tabIndex={-1}>
        <Candidate id="A" data={pair[0]} start={start} end={end} pick={setA} division={division} />
        <Candidate id="B" data={pair[1]} start={start} end={end} pick={setB} division={division} />
      </div>
      <details>
        <summary>Compare planet placements</summary>
        <Grid
          title={division + ' placements'}
          headers={['Body', 'A', 'B']}
          rows={planets.map((p, i) => [
            p,
            ...charts.map((c) => c.bodies[i].sign + ' · H' + c.bodies[i].house),
          ])}
        />
      </details>
      <h3>Birth time transitions</h3>
      <p>
        Tap a change to compare one second before and at the change. Minute samples can miss brief crossings.
        The displayed seconds describe the calculation only.
      </p>
      <ButtonRow label="Filter transitions" items={['All', ...points]} value={filter} set={by} />
      {error ? (
        <p role="alert">Could not calculate transitions.</p>
      ) : !displayed ? (
        <p role="status">Finding changes…</p>
      ) : !displayed.length ? (
        <p>No changes detected in this interval.</p>
      ) : (
        <section className="event-list" aria-label="Birth time transitions">
          {displayed.map((r) => (
            <button
              key={r.at + r.point}
              type="button"
              onClick={(e) => {
                e.currentTarget.closest('details')?.querySelector<HTMLElement>('.birth-pair')?.focus();
                setA(r.at - 1000);
                setB(r.at);
                select(r.point === 'D9 Lagna' ? 'D9' : 'D1');
              }}
            >
              <span>
                {r.point} · {r.before} → {r.after}
              </span>
              <small>{label(r.at, site.zone)}</small>
            </button>
          ))}
        </section>
      )}
      {update && (
        <>
          <h3>Dated notes</h3>
          <p>
            Compare Vimshottari periods at the recorded event time or approximate local noon. Add place and
            time in Transits. Save or export the chart to keep notes.
          </p>
          <div className="fields">
            <label>
              Event date
              <input
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                value={date}
                onChange={(e) => {
                  choose(e.target.value);
                  selectEntry(undefined);
                }}
              />
            </label>
            <label>
              Event note
              <input maxLength={800} value={note} onChange={(e) => write(e.target.value)} />
            </label>
          </div>
          {date &&
            (eventDate === undefined ? (
              <p>Event time unavailable.</p>
            ) : (
              <p role="status">
                A · {candidatePeriods(pair[0], eventDate)} · B · {candidatePeriods(pair[1], eventDate)}
              </p>
            ))}
          <button
            type="button"
            className="text-btn"
            disabled={
              !note.trim() ||
              events.length >= 200 ||
              date < '1900-01-01' ||
              date > '2100-12-31' ||
              eventDate === undefined
            }
            onClick={() => {
              update([...events, { date, note: note.trim() }].sort((x, y) => x.date.localeCompare(y.date)));
              write('');
            }}
          >
            Add event note
          </button>
          {events.map((e, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: Existing birth records may have identical notes.
            <div className="row" key={i}>
              <button
                type="button"
                onClick={() => {
                  choose(e.date);
                  selectEntry(e);
                }}
              >
                {e.date} · {e.note} · {e.time ?? 'Approximate noon'} · {e.zone ?? e.site?.zone ?? site.zone}
              </button>
              <button type="button" onClick={() => update(events.filter((_, j) => i !== j))}>
                Remove note
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}

export function BirthTimes(props: Props) {
  const [opened, open] = useState(false);
  return (
    <details
      className="panel report no-print"
      onToggle={(e) => {
        if (e.currentTarget.open) open(true);
      }}
    >
      <summary>Birth Time Explorer</summary>
      {opened && <Explorer key={props.start + '/' + props.end} {...props} />}
    </details>
  );
}
