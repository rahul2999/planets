import { useState, useEffect } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { chartNakshatras } from '../../astrology/varga';
import { dailyPins, periodPins, upcomingPhases } from '../../astrology/today';
import type { Sky } from '../../astrology/sky';
import { title, type Division, type SavedLayout } from './layout';

export function WorkspacePins({
  data,
  layout,
  jump,
}: {
  data: Sky;
  layout: SavedLayout;
  jump: (id: Division) => void;
}) {
  const [now, tick] = useState(Date.now);
  const [printing, print] = useState(false);
  useEffect(() => {
    const update = () => tick(Date.now());
    const timer = window.setInterval(update, 60000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  const zone = data.site.zone;
  const date = new Intl.DateTimeFormat('en-GB', { timeZone: zone, dateStyle: 'medium' });
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeStyle: 'short' });
  const moment = (at: number) => date.format(at) + ' · ' + time.format(at);
  const clock = (at?: number) => (at === undefined ? 'Unavailable' : time.format(at));
  const daily = layout.pins?.includes('Daily timings') ? dailyPins(data, now) : undefined;
  const periods = layout.pins?.includes('Current periods') ? periodPins(data, now) : [];
  const phases = layout.pins?.includes('Upcoming events') ? upcomingPhases(now) : [];
  const content = (paper: boolean) => (
    <>
      <p>
        {moment(now)} · {zone}
      </p>
      <div className="pin-grid">
        {layout.pins?.map((pin) => (
          <section key={pin}>
            <h3>{pin}</h3>
            {pin === 'Current periods' &&
              (periods.length ? (
                <dl>
                  {periods.map((r) => (
                    <div key={r.name}>
                      <dt>{r.name}</dt>
                      <dd>Until {moment(r.end)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Outside the 120-year Vimshottari cycle.</p>
              ))}
            {pin === 'Daily timings' && daily && (
              <dl>
                <div>
                  <dt>Sunrise · Sunset</dt>
                  <dd>
                    {clock(daily.sunrise)} · {clock(daily.sunset)}
                  </dd>
                </div>
                <div>
                  <dt>Rahu Kalam</dt>
                  <dd>{daily.rahu ? clock(daily.rahu[1]) + ' – ' + clock(daily.rahu[2]) : 'Unavailable'}</dd>
                </div>
              </dl>
            )}
            {pin === 'Upcoming events' && (
              <dl>
                {phases.map((v) => (
                  <div key={v.name}>
                    <dt>{v.name}</dt>
                    <dd>{moment(v.at)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {pin === 'Chart shortcuts' && (
              <div className="pin-links">
                {layout.charts.map(({ division }) => {
                  const star = chartNakshatras(data, division).bodies[1];
                  const label = (
                    <>
                      {title(division)}{' '}
                      <small>
                        Moon · {star.name} {star.pada}
                      </small>
                    </>
                  );
                  return paper ? (
                    <p key={division}>{label}</p>
                  ) : (
                    <button key={division} type="button" onClick={() => jump(division)}>
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
  function printPins() {
    flushSync(() => {
      tick(Date.now());
      print(true);
    });
    try {
      window.print();
    } finally {
      print(false);
    }
  }
  return (
    <section className="panel report workspace-pins no-print" aria-label="Pinned overview">
      <div className="row">
        <h2>Pinned overview</h2>
        <button type="button" onClick={printPins}>
          Print pins
        </button>
      </div>
      {content(false)}
      {printing &&
        createPortal(
          <section className="pin-print">
            <h1>Pinned overview</h1>
            {content(true)}
          </section>,
          document.body,
        )}
    </section>
  );
}
