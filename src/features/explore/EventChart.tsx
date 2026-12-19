import { Sahams } from './Sahams';
import { useState } from 'react';
import { planets, position, sky, day, type Sky } from '../../astrology/sky';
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
        <Snapshot data={data} time={time} duration={duration} seed={seed} pick={pick} id={id} set={set} />
      )}
    </div>
  );
}
function Snapshot({
  data,
  time,
  duration,
  seed,
  pick,
  id,
  set,
}: {
  data: Sky;
  time: number;
  duration?: number;
  seed: string;
  pick: (s: string) => void;
  id: Division;
  set: (id: Division) => void;
}) {
  const s = sky(time, data.site, data.settings),
    chart = project(s, (x) => divide(x, id));
  const cal = calendar(time, data.site, data.settings);
  const fmt = (n: number) => instant(n, data.site.zone);
  const l = limbs(s.longitudes[0], s.longitudes[1]);
  const start =
    seed === 'Natal Moon'
      ? data.longitudes[1]
      : seed === 'Natal Lagna'
        ? data.asc
        : seed === 'Event Lagna'
          ? s.asc
          : s.longitudes[1];
  const scale = duration && duration > 0 ? duration : undefined;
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
        headers={['Point', 'Birth D1', 'Event ' + id]}
        rows={['Lagna', ...planets].map((name, i) => [
          name,
          position(i ? data.longitudes[i - 1] : data.asc),
          position(i ? chart.longitudes[i - 1] : chart.asc),
        ])}
      />
      <Sahams data={s} />
      {scale && (
        <details>
          <summary>Compressed Vimshottari · {(scale / day).toFixed(5)} days</summary>
          <Choice
            label="Starting point"
            items={['Event Moon', 'Event Lagna', 'Natal Moon', 'Natal Lagna']}
            value={seed}
            set={pick}
          />
          <Grid
            title="One cycle"
            headers={['Lord', 'Starts', 'Ends']}
            rows={dasha(time, start, scale / day / 120).map((p, i) => [
              String(i + 1) + ' · ' + planets[p.lord],
              fmt(Math.max(time, p.start)),
              fmt(Math.min(time + scale, p.end)),
            ])}
          />
        </details>
      )}
    </>
  );
}
