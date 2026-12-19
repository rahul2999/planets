import { useState } from 'react';
import {
  instantFor,
  levels,
  periods,
  schedule,
  schemes,
  seeds,
  type Basis,
  type Segment,
} from '../../astrology/dashas';
import { planets, sky, type Sky } from '../../astrology/sky';
import { house, signOf } from '../../astrology/analysis';
import { dateISO } from '../../astrology/calendar';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { Grid } from '../reports/ReportSections';
import { Choice } from './Controls';
import { EventChart, instant } from './EventChart';

function lookup(date: string, time: string, zone: string) {
  try {
    return resolveWall(date, time, zone);
  } catch {
    return [];
  }
}
export function Periods({ data: s }: { data: Sky }) {
  const [system, pick] = useState('Vimshottari'),
    [source, start] = useState('Moon'),
    [third, split] = useState(false),
    [basis, base] = useState<Basis>('Fixed days');
  const [date, setDate] = useState(dateISO(localDate(new Date(s.at), s.site.zone))),
    [time, clock] = useState(
      new Date(s.at).toLocaleTimeString('en-GB', { timeZone: s.site.zone, hourCycle: 'h23' }),
    ),
    [zone, local] = useState(s.site.zone);
  const [which, select] = useState('First'),
    [size, setSize] = useState('1'),
    [unit, setUnit] = useState('Normal'),
    [shown, show] = useState(0);
  const origins = seeds(s),
    scheme = schemes[system];
  const { rows, total } = schedule(system, origins[source] ?? s.longitudes[1], third);
  const custom = unit !== 'Normal';
  const days = s.settings.year ?? 365.25;
  const scale = custom ? (+size * (unit === 'Days' ? 1 : days)) / total : days;
  const times = lookup(date, time, zone),
    at = times[which === 'Second' && times.length > 1 ? 1 : 0];
  const valid = scale * total > 0 && scale * total <= 365250 && (!custom || +size >= 0.001);
  const dateOf = (p: number) => instantFor(s, p, custom ? 'Fixed days' : basis, scale);
  const row = (p: Segment) => ({ ...p, from: dateOf(p.first), to: dateOf(p.last) });
  const list = valid ? rows.map(row) : [];
  const path: ReturnType<typeof row>[] = [];
  let items = list;
  if (valid && at >= s.at && at < dateOf(total)) {
    for (let i = 0; i < levels.length; i++) {
      const p = items.find((p) => at >= p.from && at < p.to);
      if (!p) break;
      path.push(p);
      items = periods(scheme, p).map(row);
    }
  }
  const selected = path[shown];
  const transits = selected ? sky(at, s.site, s.settings) : undefined;
  const fmt = (t: number) => instant(t, times.length ? zone : s.site.zone);
  return (
    <>
      <section className="panel report">
        <h2>Nakshatra Dashas</h2>
        <div className="fields">
          <Choice label="Dasha system" items={Object.keys(schemes)} value={system} set={pick} />
          <Choice
            label="Starting star from"
            items={Object.keys(origins)}
            value={origins[source] === undefined ? 'Moon' : source}
            set={start}
          />
          <Choice label="Cycle length" items={['Normal', 'Days', 'Years']} value={unit} set={setUnit} />
          {custom ? (
            <label>
              Term length
              <input
                type="number"
                min=".001"
                step="any"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </label>
          ) : (
            <Choice
              label="Year measure"
              items={['Fixed days', 'Solar angle', '360 Tithis'] as const}
              value={basis}
              set={base}
            />
          )}
        </div>
        <label className="check">
          <input type="checkbox" checked={third} onChange={(e) => split(e.target.checked)} />
          Tribhagi · three cycles at one-third length
        </label>
        <p>
          {total} nominal years · {scheme.help} Conditions are guidance. Alternate seeds are available for
          study.
        </p>
        <p>
          {custom
            ? 'Term mode fits the full cycle to the chosen length, for example a swearing-in chart.'
            : basis === 'Fixed days'
              ? 'Each year uses ' + days + ' days. Change it in chart settings.'
              : 'The clock follows the selected angle from birth.'}
        </p>
        {!valid && <p role="alert">Choose a positive term of up to 365,250 days.</p>}
        <div className="fields">
          <label>
            Event date
            <input
              type="date"
              value={date}
              min="1900-01-01"
              max="2100-12-31"
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Event time
            <input type="time" step="1" value={time} onChange={(e) => clock(e.target.value)} />
          </label>
          <label>
            Event time zone
            <input value={zone} placeholder="Asia/Kolkata" onChange={(e) => local(e.target.value)} />
          </label>
          {times.length > 1 && (
            <Choice label="Repeated time" items={['First', 'Second']} value={which} set={select} />
          )}
        </div>
        {!times.length ? (
          <p role="alert">
            Check the date, local time and time zone. A skipped time has no matching instant.
          </p>
        ) : !selected ? (
          <p>Choose an event in the cycle starting at birth.</p>
        ) : (
          <>
            <Grid
              title="Periods at event"
              headers={['Level', 'Lord', 'Start', 'End']}
              rows={path.map((r, i) => [levels[i], planets[r.lord], fmt(r.from), fmt(r.to)])}
            />
            {transits && (
              <Grid
                title="Transits from the natal period lord"
                headers={[
                  'Moving planet',
                  ...path.slice(0, 2).map((r, i) => levels[i] + ' · ' + planets[r.lord]),
                ]}
                rows={[4, 6, 7, 8].map((j) => [
                  planets[j],
                  ...path
                    .slice(0, 2)
                    .map((p) => 'H' + house(signOf(transits.longitudes[j]), signOf(s.longitudes[p.lord]))),
                ])}
              />
            )}
            <Choice
              label="Inspect period"
              items={levels}
              value={levels[shown]}
              set={(v) => show(levels.indexOf(v))}
            />
            <details>
              <summary>Period entry chart · {planets[selected.lord]}</summary>
              <EventChart data={s} at={selected.from} duration={selected.to - selected.from} />
            </details>
            <Grid
              title="Subperiods"
              headers={['Lord', 'Start', 'End']}
              rows={periods(scheme, selected)
                .map(row)
                .map((r) => [planets[r.lord], fmt(r.from), fmt(r.to)])}
            />
          </>
        )}
        {valid && (
          <Grid
            title="Major periods"
            headers={['Period', 'Lord', 'Starts', 'Ends']}
            rows={list.map((r, i) => [String(i + 1), planets[r.lord], fmt(r.from), fmt(r.to)])}
          />
        )}
      </section>
    </>
  );
}
