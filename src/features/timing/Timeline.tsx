import { useChartDisplay } from '../charts/names';
import { chartBodies } from '../../astrology/chart';
import { TransitPoints } from './TransitPoints';
import { Junctions } from './Junctions';
import { ButtonRow } from '../../components/ButtonRow';
import { Reminders } from './Reminders';
import { describeReturn } from './ReturnPass';
import { ReturnTable, ReadingAtReturn, type Selection } from './ReturnTable';
import type { LifeEvent } from '../birth/birth';
import { bindus } from '../../astrology/analysis';
import { ScrollRegion } from '../../components/ScrollRegion';
import { TransitFinder } from './TransitFinder';
import { useRef, useState } from 'react';
import { displayPositions, day, mansion, planets, position, sky, type Sky } from '../../astrology/sky';
import { children, current, dasha } from '../../astrology/timing';
import { Journal } from './Journal';
import { useViewOption } from '../../app/chartReload';
import { PeriodBrowser } from './PeriodBrowser';
import { taraBala } from '../../astrology/indicators';
import { useTransitClock, TransitControls, QuickTransit } from './QuickTransit';
import { signs } from '../../astrology/chart';

export function Timing({
  data,
  events,
  update,
}: {
  data: Sky;
  events: LifeEvent[];
  update?: (events: LifeEvent[]) => void;
}) {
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

  const matrix = bindus(data);
  const houses = useViewOption('transitBase', 'Transit Lagna');
  const { outer } = useChartDisplay();
  const natal = displayPositions(data, outer);
  const transit = live && displayPositions(live, outer);
  const [requested, setOrigin] = useViewOption('transitOrigin', -1);
  const origin = requested < natal.longitudes.length ? requested : -1;
  const reference = origin < 0 ? data.asc : natal.longitudes[origin];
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
        {transit && (
          <QuickTransit
            key={selected?.at ?? 'clock'}
            live={transit}
            reference={reference}
            houses={houses}
            initial={selected?.hit?.body ?? (selected ? target?.lord : 1)}
          />
        )}
        {live && selected && (
          <ReadingAtReturn zone={zone} birth={data} live={live} selection={selected} list={list} />
        )}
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
          <Journal data={data} events={events} update={update} zone={zone} at={ms} inspect={viewEvent} />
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
        {transit && (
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
                {chartBodies.slice(0, natal.longitudes.length).map(({ name: p }, i) => (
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
                  {transit.longitudes.map((v, i) => (
                    <tr key={chartBodies[i].name}>
                      <th scope="row">
                        {chartBodies[i].name} {transit.speed[i] < 0 && '℞'}
                      </th>
                      <td>{position(v)}</td>
                      <td>{((Math.floor(v / 30) - Math.floor(reference / 30) + 12) % 12) + 1}</td>
                      <td>{position(natal.longitudes[i])}</td>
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
      <PeriodBrowser key={data.at} data={data} list={list} selected={ms} zone={zone} />
    </div>
  );
}
