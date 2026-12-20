import { BinaryChoice } from '../../components/BinaryChoice';
import { useState } from 'react';
import { instantFor, levels, schemes, seeds, type Basis, type Segment } from '../../astrology/dashas';
import { planetarySystems, planetaryPeriods, moolaSeeds } from '../../astrology/planetaryPeriods';
import { planets, sky, type Sky } from '../../astrology/sky';
import { house, signOf } from '../../astrology/analysis';
import { dateISO } from '../../astrology/calendar';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { Grid } from '../reports/ReportSections';
import { Choice } from './Controls';
import { PeriodVisits } from './PeriodVisits';
import { EventChart, instant } from './EventChart';

function lookup(date: string, time: string, zone: string) {
  try {
    return resolveWall(date, time, zone);
  } catch {
    return [];
  }
}
export function Periods({ data: s, system, pick }: { data: Sky; system: string; pick: (s: string) => void }) {
  const [origin, reference] = useState(moolaSeeds[0]),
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
  const origins = seeds(s);
  const usesStar = !!schemes[system] || system === 'Rasi-Bhukta Vimshottari';
  const grouped = !usesStar && !system.startsWith('Tithi ');
  const {
    rows,
    total,
    help,
    children,
    label,
    reference: originOf,
  } = planetaryPeriods(s, system, origins[source] ?? s.longitudes[1], third, origin);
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
      if (i + 1 < levels.length) items = children(p, i).map(row);
    }
  }
  const selected = path[shown];
  const transits = selected ? sky(at, s.site, s.settings) : undefined;
  const fmt = (t: number) => instant(t, times.length ? zone : s.site.zone);
  return (
    <>
      <section className="panel report">
        <h2>Planetary periods</h2>
        <div className="fields">
          <Choice buttons label="Dasha system" items={planetarySystems} value={system} set={pick} />
          {system === 'Moola' && (
            <Choice label="Moola reference" items={moolaSeeds} value={origin} set={reference} />
          )}
          {usesStar && (
            <Choice
              label="Starting star from"
              items={Object.keys(origins)}
              value={origins[source] === undefined ? 'Moon' : source}
              set={start}
            />
          )}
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
        {!grouped && (
          <BinaryChoice value={third} set={split}>
            Tribhagi · three cycles at one-third length
          </BinaryChoice>
        )}
        <p>
          {total} nominal years · {help} {grouped && 'The sequence starts with ' + label(rows[0], 0) + '.'}{' '}
          {usesStar && 'Alternate seeds are available for study.'}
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
              headers={[
                'Level',
                system === 'Rasi-Bhukta Vimshottari' ? 'Lord or sign' : 'Lord',
                'Start',
                'End',
              ]}
              rows={path.map((r, i) => [levels[i], label(r, i), fmt(r.from), fmt(r.to)])}
            />
            {transits && (
              <Grid
                title={
                  system === 'Rasi-Bhukta Vimshottari'
                    ? 'Transits from the period lord and sign'
                    : 'Transits from the natal period lord'
                }
                headers={[
                  'Moving planet',
                  ...path.slice(0, 2).map((r, i) => levels[i] + ' · ' + label(r, i)),
                ]}
                rows={[4, 6, 7, 8].map((j) => [
                  planets[j],
                  ...path
                    .slice(0, 2)
                    .map((p, i) => 'H' + house(signOf(transits.longitudes[j]), originOf(p, i))),
                ])}
              />
            )}
            <PeriodVisits
              at={at}
              zone={zone}
              settings={s.settings}
              ranges={path.slice(0, 2).map((p, i) => ({ ...p, origin: originOf(p, i), name: label(p, i) }))}
            />
            <Choice
              buttons
              label="Inspect period"
              items={levels}
              value={levels[shown]}
              set={(v) => show(levels.indexOf(v))}
            />
            <details>
              <summary>Period entry chart · {label(selected, shown)}</summary>
              <EventChart data={s} at={selected.from} duration={selected.to - selected.from} />
            </details>
            <Grid
              title="Subperiods"
              headers={[system === 'Rasi-Bhukta Vimshottari' ? 'Sign' : 'Lord', 'Start', 'End']}
              rows={children(selected, shown)
                .map(row)
                .map((r) => [label(r, shown + 1), fmt(r.from), fmt(r.to)])}
            />
          </>
        )}
        {valid && (
          <Grid
            title="Major periods"
            headers={['Period', 'Lord', 'Starts', 'Ends']}
            rows={list.map((r, i) => [String(i + 1), label(r, 0), fmt(r.from), fmt(r.to)])}
          />
        )}
      </section>
    </>
  );
}
