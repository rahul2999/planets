import { BinaryChoice } from '../../components/BinaryChoice';
import { sahams } from '../../astrology/sahams';
import { useEffect, useMemo, useState } from 'react';
import { dateISO } from '../../astrology/calendar';
import { day, norm, planets, type Sky } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import type { Division } from '../../astrology/divisions';
import { kinds, steps, type EventKind, type Query } from '../../astrology/events';
import { Varga, Choice } from './Controls';
import { EventChart, instant } from './EventChart';
export function Events({ data }: { data: Sky }) {
  const [kind, set] = useState<EventKind | 'Swearing-in'>('Solar return'),
    [date, edit] = useState(dateISO(localDate(new Date(), data.site.zone))),
    [time, clock] = useState('12:00');
  const [level, step] = useState('Year'),
    [mean, model] = useState(false),
    [id, divide] = useState<Division>('D9');
  const [a, one] = useState('Jupiter'),
    [b, two] = useState('Sun'),
    [point, ref] = useState('Sun'),
    [offset, amount] = useState('0'),
    [minutes, arc] = useState('0'),
    [years, cycle] = useState('12');
  const [index, open] = useState(0),
    [pair, show] = useState<(number | undefined)[]>(),
    [span, compress] = useState('Event interval'),
    [length, resize] = useState('365');
  const term = kind === 'Swearing-in';
  const annual = kind.endsWith('Pravesha'),
    solar = kind === 'Solar return',
    conj = kind === 'Conjunction' || kind === 'Opposition',
    target = kind === 'Target longitude',
    life = kind === 'Life cycle',
    progress = kind === 'Solar progression';
  const possible = resolveWall(date, time, data.site.zone);
  const at = term || life || progress ? data.at : possible[0];
  const body = a === 'Lagna' ? 9 : planets.indexOf(a),
    other = planets.indexOf(b);
  const lots = useMemo(() => sahams(data), [data]);
  const label = (x: { name: string }) => x.name + ' Saham';
  const lot = lots.find((x) => label(x) === point);
  const base =
    point === 'Lagna'
      ? data.asc
      : planets.includes(point)
        ? data.longitudes[planets.indexOf(point)]
        : (lot?.angle ?? signs.indexOf(point) * 30);
  const angle = norm(base + +offset + +minutes / 60);
  const parts = solar ? 12 ** steps.indexOf(level) : level === 'Day' ? 30 : level === 'Month' ? 12 : 1;
  const valid =
    Number.isFinite(at) &&
    (!conj || (body !== other && (body < 7 || other < 7))) &&
    (!life || (+years >= 1 && +years <= 200 && Number.isInteger(+years))) &&
    (!target ||
      (base >= 0 && offset !== '' && minutes !== '' && Math.abs(+offset) <= 360 && Math.abs(+minutes) < 60));
  useEffect(() => {
    show(undefined);
    open(0);
    if (!valid) return;
    if (kind === 'Swearing-in') {
      show([data.at]);
      return;
    }
    const worker = new Worker(new URL('../../workers/events.ts', import.meta.url), { type: 'module' });
    const input: Query = { data, kind, at, body, other, division: id, mean, angle, parts, years: +years };
    worker.onmessage = (e) => show(e.data);
    worker.onerror = () => show([]);
    worker.postMessage(input);
    return () => worker.terminate();
  }, [data, kind, at, body, other, id, angle, parts, years, mean, valid]);
  const t = pair?.[index];
  const following = pair?.[index + 1];
  const duration =
    span === 'Event interval'
      ? !life && !progress && t !== undefined && following !== undefined
        ? following - t
        : undefined
      : +length * day * (span === 'Years' ? (data.settings.year ?? 365.25) : 1);
  return (
    <section className="panel report">
      <h2>Returns and event charts</h2>
      <div className="fields">
        <Choice
          buttons
          label="Find event"
          items={[...kinds, 'Swearing-in'] as const}
          value={kind}
          set={(v) => {
            if (v === 'Swearing-in') compress('Days');
            else if (term) compress('Event interval');
            set(v);
            step('Year');
            one('Jupiter');
          }}
        />
        {!term && !life && !progress && (
          <>
            <label>
              Search date
              <input
                type="date"
                value={date}
                min="1900-01-01"
                max="2100-12-31"
                onChange={(e) => edit(e.target.value)}
              />
            </label>
            <label>
              Local time
              <input type="time" value={time} onChange={(e) => clock(e.target.value)} />
            </label>
          </>
        )}
        {life && (
          <label>
            Years from chart
            <input type="number" value={years} min="1" max="200" onChange={(e) => cycle(e.target.value)} />
          </label>
        )}
        {(solar || annual) && (
          <Choice
            label="Return interval"
            items={solar ? steps : kind === 'Tithi Pravesha' ? ['Year', 'Month', 'Day'] : ['Year', 'Month']}
            value={level}
            set={step}
          />
        )}
        {(progress || kind === 'Division change') && (
          <Varga label="Search division" value={id} set={divide} />
        )}
        {(target || conj || kind.endsWith('change')) && (
          <Choice
            label="Moving body"
            items={kind.endsWith('change') ? [...planets, 'Lagna'] : planets}
            value={a}
            set={one}
          />
        )}
        {conj && <Choice label="Second moving body" items={planets} value={b} set={two} />}
        {target && (
          <>
            <Choice
              label="Natal point or sign start"
              items={[...planets, 'Lagna', ...signs, ...lots.map(label)]}
              value={point}
              set={ref}
            />
            <label>
              Offset in degrees (±)
              <input
                type="number"
                min="-360"
                max="360"
                step="any"
                value={offset}
                onChange={(e) => amount(e.target.value)}
              />
            </label>
            <label>
              Extra arcminutes (±)
              <input
                type="number"
                min="-59.999"
                max="59.999"
                step="any"
                value={minutes}
                onChange={(e) => arc(e.target.value)}
              />
            </label>
          </>
        )}
      </div>
      {solar && (
        <BinaryChoice value={mean} set={model}>
          Mean solar motion · 365.25636 days per year
        </BinaryChoice>
      )}
      <p>
        {data.site.zone} ·{' '}
        {term
          ? 'The term starts at the open chart time.'
          : life || progress
            ? 'Measured from the chart time.'
            : 'Dates bracket the local time. Searches use samples and can miss brief changes.'}{' '}
        {!term && possible.length > 1 && 'First occurrence of the repeated time.'}{' '}
        {target && valid && 'Target ' + angle.toFixed(6) + '°. '}
        {target && lot && lot.name + ' · ' + lot.formula + (lot.correction ? ' + 30°' : '') + '.'}
        {target && !lots.length && 'Sahams need a local sunrise and sunset.'}
        {progress && 'Solar step ' + (30 / Number(id.slice(1))).toFixed(5) + '°.'}
        {annual &&
          'Yearly returns require the Sun in the natal sign. Monthly returns use the next repeat of the natal angle.'}
        {kind === 'Annual Full Moon' && 'Full Moon with the Sun in Aries.'}
        {kind === 'Lunar new year' && 'New Moon with the Sun in Pisces.'}
        {kind === 'Financial year' && 'April 1 at local midnight.'}
      </p>
      {!valid ? (
        <p role="alert">Check the date and numbers. Choose distinct planets outside a fixed node pair.</p>
      ) : !pair ? (
        <p role="status">Calculating…</p>
      ) : (
        <>
          {!term && (
            <div className="tool-menu">
              {['Previous', 'Next'].map((label, i) => (
                <button type="button" key={label} aria-pressed={index === i} onClick={() => open(i)}>
                  {label} · {pair[i] === undefined ? 'Unavailable' : instant(pair[i], data.site.zone)}
                </button>
              ))}
            </div>
          )}
          {t === undefined ? (
            <p>No crossing found in the search window within 1900–2100.</p>
          ) : (
            <>
              <div className="fields">
                <Choice
                  buttons
                  label="Compress cycle to"
                  items={term ? ['Days', 'Years'] : ['Event interval', 'Days', 'Years']}
                  value={span}
                  set={compress}
                />
                {span !== 'Event interval' && (
                  <label>
                    Length
                    <input type="number" value={length} step="any" onChange={(e) => resize(e.target.value)} />
                  </label>
                )}
              </div>
              {span === 'Event interval' && duration && following !== undefined && (
                <p>Interval ends {instant(following, data.site.zone)}.</p>
              )}
              {span === 'Event interval' && !duration && (
                <p>Select Days or Years to set a cycle length for this chart.</p>
              )}
              {span !== 'Event interval' && (!duration || duration < 0 || duration > day * 365250) && (
                <p role="alert">Enter a positive length up to 365,250 days.</p>
              )}
              {term && duration !== undefined && duration > 0 && duration <= day * 365250 && (
                <p>Term ends {instant(t + duration, data.site.zone)}.</p>
              )}
              <EventChart
                data={data}
                at={t}
                solarYear={solar && parts === 1 && span === 'Event interval' && t >= data.at - 1000}
                duration={duration && duration <= day * 365250 ? duration : undefined}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
