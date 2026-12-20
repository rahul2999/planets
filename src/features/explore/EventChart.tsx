import { progressed, shares, patyayini, type Interval } from '../../astrology/annual';
import { levels } from '../../astrology/dashas';
import { Sahams } from './Sahams';
import { useState } from 'react';
import { planets, position, nakshatraLabel, sky, day, type Sky } from '../../astrology/sky';
import { events, calendar, limbs } from '../../astrology/calendar';
import { inRange } from '../../astrology/events';
import { project } from '../../astrology/customVarga';
import { divide } from '../../astrology/varga';
import { dasha } from '../../astrology/timing';
import type { Division } from '../../astrology/divisions';
import { Choice, Plot, Varga } from './Controls';
import { Grid } from '../reports/ReportSections';
export function instant(at: number, zone: string) {
  return new Date(at).toLocaleString('en-GB', { timeZone: zone, hourCycle: 'h23' });
}
export function EventChart({ data, at, duration }: { data: Sky; at: number; duration?: number }) {
  const [id, set] = useState<Division>('D1'),
    [rise, toggle] = useState(false),
    [seed, pick] = useState('Event Moon');
  if (!inRange(at)) return <p>Chart time is outside 1900–2100.</p>;
  const time = rise ? events(at, data.site, data.settings).Sunrise : at;
  return (
    <div className="report">
      <label className="check">
        <input type="checkbox" checked={rise} onChange={(e) => toggle(e.target.checked)} />
        Use sunrise on this local date
      </label>
      {time === undefined ? (
        <p>No sunrise on this date.</p>
      ) : (
        <Snapshot
          key={at}
          year={Math.floor((at - data.at) / (365.25636 * day) + 0.001)}
          data={data}
          time={time}
          duration={duration}
          seed={seed}
          pick={pick}
          id={id}
          set={set}
        />
      )}
    </div>
  );
}
function Snapshot({
  year,
  data,
  time,
  duration,
  seed,
  pick,
  id,
  set,
}: {
  year: number;
  data: Sky;
  time: number;
  duration?: number;
  seed: string;
  pick: (s: string) => void;
  id: Division;
  set: (id: Division) => void;
}) {
  const [step, change] = useState(String(year));
  const [path, show] = useState<number[]>([]);
  const s = sky(time, data.site, data.settings),
    chart = project(s, (x) => divide(x, id));
  const cal = calendar(time, data.site, data.settings);
  const fmt = (n: number) => instant(n, data.site.zone);
  const l = limbs(s.longitudes[0], s.longitudes[1]);
  const start = seed.startsWith('Progressed')
    ? progressed(data, +step, seed.endsWith('Lagna'))
    : seed === 'Natal Moon'
      ? data.longitudes[1]
      : seed === 'Natal Lagna'
        ? data.asc
        : seed === 'Event Lagna'
          ? s.asc
          : s.longitudes[1];
  const scale = duration && duration > 0 ? duration : undefined;
  const order = shares(s);
  const top: Interval = { start: time, end: time + (scale ?? 0), lead: 0 };
  let spans = patyayini(order, top);
  const trail: string[] = [];
  for (const j of path) {
    const parent = spans[j];
    if (!parent) break;
    trail.push(order[parent.lead].name);
    spans = patyayini(order, parent);
  }
  const valid =
    !seed.startsWith('Progressed') || (step !== '' && Number.isInteger(+step) && Math.abs(+step) <= 1000);
  return (
    <>
      <p>
        {fmt(time)} · {data.site.zone}
      </p>
      <p>
        {cal.vara} · {cal.month} · {l.Tithi} · {l.Nakshatra} · {l.Yoga} · {l.Karana}
      </p>
      <Varga label="Event division" value={id} set={set} />
      <Plot data={chart} />
      <Grid
        title="Event positions"
        headers={['Point', 'Birth D1', 'Event ' + id, id + ' Nakshatra']}
        rows={['Lagna', ...planets].map((name, i) => [
          name,
          position(i ? data.longitudes[i - 1] : data.asc),
          position(i ? chart.longitudes[i - 1] : chart.asc),
          nakshatraLabel(i ? chart.longitudes[i - 1] : chart.asc),
        ])}
      />
      <Sahams data={s} />
      {scale && (
        <details>
          <summary>Compressed Vimshottari · {(scale / day).toFixed(5)} days</summary>
          <Choice
            label="Starting point"
            items={[
              'Event Moon',
              'Event Lagna',
              'Natal Moon',
              'Natal Lagna',
              'Progressed Moon',
              'Progressed Lagna',
            ]}
            value={seed}
            set={pick}
          />
          {seed.startsWith('Progressed') && (
            <>
              <label>
                Progression years
                <input
                  type="number"
                  min="-1000"
                  max="1000"
                  step="1"
                  value={step}
                  onChange={(e) => change(e.target.value)}
                />
              </label>
              <p>Advance the natal Moon by one star or Lagna by one sign per year.</p>
            </>
          )}
          {valid ? (
            <>
              <p>Seed · {position(start)}</p>
              <Grid
                title="One cycle"
                headers={['Lord', 'Starts', 'Ends']}
                rows={dasha(time, start, scale / day / 120).map((p, i) => [
                  String(i + 1) + ' · ' + planets[p.lord],
                  fmt(Math.max(time, p.start)),
                  fmt(Math.min(time + scale, p.end)),
                ])}
              />
            </>
          ) : (
            <p role="alert">Enter whole years between −1000 and 1000.</p>
          )}
        </details>
      )}
      {scale && (
        <details>
          <summary>Patyayini Dasha</summary>
          <p>
            Each share follows the gap between the rising point and planets sorted by degree within a sign.
            Select a period for its subdivisions.
          </p>
          <h3>{[...trail, levels[trail.length]].join(' › ')}</h3>
          {path.length > 0 && (
            <button type="button" className="text-btn" onClick={() => show(path.slice(0, -1))}>
              Up one level
            </button>
          )}
          {spans.length ? (
            <>
              <Grid
                title="Patyayini periods"
                headers={['Lord', 'Starts', 'Ends', 'Share']}
                rows={spans.map((r) => [
                  order[r.lead].name,
                  fmt(r.start),
                  fmt(r.end),
                  (order[r.lead].weight * 100).toFixed(2) + '%',
                ])}
              />
              {trail.length < 5 && (
                <div className="tool-menu">
                  {spans.map((r, i) => (
                    <button type="button" key={r.lead} onClick={() => show([...path, i])}>
                      Inside {order[r.lead].name}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p>No positive intervals.</p>
          )}
        </details>
      )}
    </>
  );
}
