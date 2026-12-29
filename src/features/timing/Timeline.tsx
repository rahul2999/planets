import { TransitPoints } from './TransitPoints';
import { Junctions } from './Junctions';
import { ButtonRow } from '../../components/ButtonRow';
import { Reminders } from './Reminders';
import { describeReturn, ReturnTable, ReadingAtReturn, type Selection } from './ReturnTable';
import { EventChart } from '../explore/EventChart';
import type { LifeEvent } from '../birth/birth';
import { bindus } from '../../astrology/analysis';
import { ScrollRegion } from '../../components/ScrollRegion';
import { TransitFinder } from './TransitFinder';
import { useRef, useState } from 'react';
import { day, mansion, planets, position, sky, type Sky } from '../../astrology/sky';
import { children, current, dasha, type Period } from '../../astrology/timing';
import { dateISO } from '../../astrology/calendar';
import { localDate } from '../../locations/places';
import { useViewOption } from '../../app/chartReload';
import { calendarFile, saveFile } from '../../downloads/reports';
import { taraBala } from '../../astrology/indicators';
import { useTransitClock, TransitControls, QuickTransit } from './QuickTransit';
import { signs } from '../../astrology/chart';

function Periods({
  data,
  list,
  level,
  selected,
  zone,
}: {
  data: Sky;
  list: Period[];
  level: number;
  selected: number;
  zone: string;
}) {
  const [cast, display] = useState<number>();
  const [opened, setOpen] = useState<Period['index']>();
  const [first, setFirst] = useState<number>();
  const format = (t: number) =>
    new Date(t).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: zone,
      ...(level >= 2 ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
  const name = ['Mahadasha', 'Antardasha', 'Pratyantardasha', 'Sookshma', 'Prana', 'Deha'][level];
  const precise = (t: number) => new Date(t).toLocaleString('en-GB', { timeZone: zone });
  return (
    <div className="periods">
      <h3>{name}</h3>
      {list.map((p) => {
        const open = p.index === opened && p.start === first;
        return (
          <div key={p.start}>
            <button
              type="button"
              aria-expanded={open}
              aria-current={selected >= p.start && selected < p.end}
              onClick={() => {
                setOpen(open ? undefined : p.index);
                setFirst(p.start);
              }}
            >
              {planets[p.lord]}
              <small>
                {format(p.start)} – {format(p.end)}
              </small>
              {level < 5 && (open ? '−' : '+')}
            </button>
            {open && (
              <div className="row period-date">
                <small>
                  {precise(p.start)} – {precise(p.end)} · {zone}
                </small>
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
            )}
            {open && cast === p.start && <EventChart data={data} at={p.start} duration={p.end - p.start} />}
            {open &&
              (level < 5 ? (
                <Periods data={data} level={level + 1} list={children(p)} selected={selected} zone={zone} />
              ) : (
                <p>{((p.end - p.start) / 3600000).toFixed(2)} hours</p>
              ))}
          </div>
        );
      })}
    </div>
  );
}

export function Timing({
  data,
  events,
  update,
}: {
  data: Sky;
  events: LifeEvent[];
  update?: (events: LifeEvent[]) => void;
}) {
  const [note, write] = useState('');
  const [birthClock, setBirthClock] = useViewOption('birthClock', false);
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || data.site.zone;
  const birthZone = Intl.DateTimeFormat('en', { timeZone: data.site.zone }).resolvedOptions().timeZone;
  const zone = birthClock ? data.site.zone : localZone;
  const clock = useTransitClock(zone, useViewOption('transitAt', null));
  const { ms, start, inspect, setInspect } = clock;
  const previousEvent = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = dasha(data.at, data.longitudes[1], data.settings.year);
  const [choice, choose] = useState<Selection>();
  const selected = choice?.at === inspect ? choice : undefined;
  const [eventTitle, setEventTitle] = useState('');
  function viewEvent(at: number, title: string, selection?: Selection) {
    setEventTitle(title);
    previousEvent.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    choose(selection);
    setInspect(at);
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: 'start' });
  }
  const target = current(ms, list);
  const sub = target && current(ms, children(target));
  const live = Number.isFinite(ms) ? sky(ms, data.site, data.settings) : null;
  const [showPoints, togglePoints] = useState(false);
  const [showChanges, show] = useState(false);
  const [filter, byPlanet] = useState('');
  const matrix = bindus(data);
  const houses = useViewOption('transitBase', 'Transit Lagna');
  const [origin, setOrigin] = useViewOption('transitOrigin', -1);
  const reference = origin < 0 ? data.asc : data.longitudes[origin];
  const saturn =
    live && (Math.floor(live.longitudes[6] / 30) - Math.floor(data.longitudes[1] / 30) + 12) % 12;
  const tara = live && taraBala(data.longitudes[1], live.longitudes[1]);
  const phase =
    saturn === 11 ? 'Rising' : saturn === 0 ? 'Peak' : saturn === 1 ? 'Setting' : 'Outside Sade Sati';
  return (
    <div className="timing-grid">
      <section className="panel report">
        <h2 id="periods" tabIndex={-1} ref={heading}>
          Quick transits
        </h2>
        {localZone !== birthZone && (
          <ButtonRow
            label="Time zone for transits"
            items={['Local time', 'Birthplace time'] as const}
            value={birthClock ? 'Birthplace time' : 'Local time'}
            set={(value) => {
              if (birthClock === (value === 'Birthplace time')) return;
              clock.clearDraft();
              setBirthClock(value === 'Birthplace time');
            }}
          />
        )}
        <TransitControls clock={clock} />
        {live && (
          <QuickTransit
            key={selected?.at ?? 'clock'}
            live={live}
            reference={reference}
            houses={houses}
            initial={selected?.hit?.body ?? (selected ? target?.lord : 1)}
          />
        )}
        {live && selected && <ReadingAtReturn birth={data} live={live} selection={selected} list={list} />}
        {selected && (
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setInspect(undefined);
              choose(undefined);
              requestAnimationFrame(() => {
                const el =
                  document.getElementById('crossing-' + selected.at) ?? document.getElementById('returns');
                el?.focus();
                el?.scrollIntoView({ block: 'center' });
              });
            }}
          >
            Back to timeline
          </button>
        )}
        {inspect !== undefined && (
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setInspect(undefined);
              requestAnimationFrame(() => {
                const el = previousEvent.current;
                if (el?.isConnected) {
                  el.focus();
                  el.scrollIntoView({ block: 'center' });
                }
              });
            }}
          >
            Back to search date
          </button>
        )}
        <Reminders data={data} zone={zone} at={ms} title={inspect === undefined ? undefined : eventTitle} />
        {update && Number.isFinite(ms) && (
          <details className="private-notes">
            <summary>Private timeline notes ({events.length})</summary>
            <p>
              Notes use the selected date. Save the chart or export JSON to keep changes. Saving creates a
              copy.
            </p>
            <label>
              Note for {dateISO(localDate(new Date(ms), zone))}
              <textarea value={note} maxLength={800} onChange={(e) => write(e.target.value)} />
            </label>
            <button
              type="button"
              className="text-btn"
              disabled={!note.trim() || events.length >= 200}
              onClick={() => {
                update(
                  [...events, { date: dateISO(localDate(new Date(ms), zone)), note: note.trim() }].sort(
                    (a, b) => a.date.localeCompare(b.date),
                  ),
                );
                write('');
              }}
            >
              Add dated note
            </button>
            {events.map((e, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: Entries can have identical dates and text. Rows hold no local state.
              <div className="row" key={i}>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setInspect(undefined);
                    clock.pick({ date: e.date, time: '12:00:00' });
                  }}
                >
                  {e.date}
                </button>
                <span>{e.note}</span>
                <button type="button" onClick={() => update(events.filter((_, j) => j !== i))}>
                  Remove note
                </button>
              </div>
            ))}
          </details>
        )}
        <h3>
          {target && sub ? planets[target.lord] + ' / ' + planets[sub.lord] : 'Outside the displayed cycle'}
        </h3>
        <p>
          {target && sub && (
            <>
              Remaining · {((target.end - ms) / day).toFixed(1)} days in the major period,{' '}
              {((sub.end - ms) / day).toFixed(1)} in the subperiod.{' '}
            </>
          )}
          Vimshottari balance at birth ·{' '}
          {((list[0].end - data.at) / day / (data.settings.year ?? 365.25)).toFixed(2)} years of{' '}
          {planets[list[0].lord]}.
        </p>

        <details onToggle={(e) => show(e.currentTarget.open)}>
          <summary>Period changes · Mahadasha and Antardasha</summary>
          {showChanges && <Junctions birth={data} zone={zone} list={list} at={start} inspect={viewEvent} />}
        </details>
        {live && (
          <details open>
            <summary>Transits compared with birth</summary>
            <p>
              {saturn !== null && [0, 1, 11].includes(saturn) ? 'Sade Sati · ' : ''}
              {phase}
            </p>
            {tara && (
              <p>
                Tara Bala · <strong>{tara.name}</strong> · Star {tara.count} from the birth Moon
              </p>
            )}
            <label>
              Count houses from
              <select value={origin} onChange={(e) => setOrigin(Number(e.target.value))}>
                <option value="-1">Lagna</option>
                {planets.map((p, i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <ScrollRegion label="Transits compared with birth">
              <table>
                <thead>
                  <tr>
                    <th>Planet</th>
                    <th>Transit</th>
                    <th>H</th>
                    <th>Birth</th>
                    <th>Star · Pada</th>
                    <th>Bindus · BAV / SAV</th>
                  </tr>
                </thead>
                <tbody>
                  {live.longitudes.map((v, i) => (
                    <tr key={planets[i]}>
                      <th scope="row">
                        {planets[i]} {live.speed[i] < 0 && '℞'}
                      </th>
                      <td>{position(v)}</td>
                      <td>{((Math.floor(v / 30) - Math.floor(reference / 30) + 12) % 12) + 1}</td>
                      <td>{position(data.longitudes[i])}</td>
                      <td>
                        {mansion(v).name} · {mansion(v).pada}
                      </td>
                      <td>
                        {matrix[Math.floor(v / 30)].points[i]?.length ?? '—'} /{' '}
                        {matrix[Math.floor(v / 30)].total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
            <p>
              BAV and SAV are the planet and total birth points in the transited sign. Houses counted from
              natal {signs[Math.floor(reference / 30)]} {origin < 0 ? 'Lagna' : planets[origin]}.
            </p>
          </details>
        )}
        {live && (
          <details onToggle={(e) => togglePoints(e.currentTarget.open)}>
            <summary>Ashtakavarga · three references</summary>
            {showPoints && (
              <TransitPoints data={data} live={live} major={target?.lord} origin={origin} set={setOrigin} />
            )}
          </details>
        )}
      </section>
      <ReturnTable
        zone={zone}
        birth={data}
        list={list}
        start={start}
        inspect={inspect}
        select={(row) =>
          viewEvent(
            row.at,
            row.hit
              ? describeReturn(row.hit)
              : (planets[current(row.at, list)?.lord ?? -1] ?? 'Major') + ' period',
            row,
          )
        }
      />
      {Number.isFinite(start) && <TransitFinder zone={zone} data={data} start={start} inspect={viewEvent} />}
      <section className="panel report">
        <label>
          Mahadasha lord
          <select value={filter} onChange={(e) => byPlanet(e.target.value)}>
            <option value="">All planets</option>
            {planets.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Periods
          data={data}
          list={filter ? list.filter((p) => planets[p.lord] === filter) : list}
          selected={ms}
          level={0}
          zone={zone}
        />
        <p>
          Open a period for its subdivisions. Dates use {zone} and {data.settings.year ?? 365.25} days per
          year. Full periods at the edges extend beyond the 120-year window.
        </p>
      </section>
    </div>
  );
}
