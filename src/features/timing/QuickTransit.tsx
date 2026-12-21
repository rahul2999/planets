import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { TimeSteps } from '../../components/TimeSteps';
import { localClock, type LocalClock } from '../../locations/step';
import { resolveWall, utcLabel } from '../../locations/time';
import { chartFor } from '../../astrology/varga';
import { position, planets, nakshatraLabel, type Sky } from '../../astrology/sky';
import { signOf } from '../../astrology/placements';
import { signs } from '../../astrology/chart';
import { readFrom } from '../charts/reference';
import { Kundli } from '../charts/Kundli';

export function useTransitClock(
  zone: string,
  [fixed, save]: readonly [number | null, (at: number | null) => void],
) {
  const [now, tick] = useState(Date.now);
  const [draft, edit] = useState<LocalClock>();
  const [inspect, setInspect] = useState<number>();
  useEffect(() => {
    if (fixed !== null || draft || inspect !== undefined) return;
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [fixed, draft, inspect]);
  const automatic = fixed === null && !draft;
  const current = fixed ?? now;
  const value = inspect !== undefined ? localClock(inspect, zone) : (draft ?? localClock(current, zone));
  const candidates = resolveWall(value.date, value.time, zone);
  const start = automatic || !draft ? current : (fixed ?? NaN);
  const ms = inspect ?? start;
  function pick(next: LocalClock) {
    const times = resolveWall(next.date, next.time, zone);
    const at = times[next.second && times.length > 1 ? 1 : 0];
    if (at !== undefined && next.date >= '1900-01-01' && next.date <= '2100-12-31') save(at);
    else save(null);
    edit(next);
    setInspect(undefined);
  }
  function reset() {
    tick(Date.now());
    edit(undefined);
    save(null);
    setInspect(undefined);
  }
  return { value, candidates, ms, start, automatic, inspect, setInspect, pick, reset, zone };
}
export function TransitControls({ clock }: { clock: ReturnType<typeof useTransitClock> }) {
  const { value, candidates, ms, automatic, inspect, pick, reset, zone } = clock;
  return (
    <>
      <div className="row transit-clock">
        <small>
          {automatic && inspect === undefined ? 'Live · ' : ''}
          {zone} {Number.isFinite(ms) && utcLabel(value.date, value.time, Math.floor(ms / 1000) * 1000)}
        </small>
        <button type="button" className="text-btn" onClick={reset}>
          Now
        </button>
      </div>
      <div className="clock-inputs">
        <input
          type="date"
          aria-label="Explore date"
          min="1900-01-01"
          max="2100-12-31"
          value={value.date}
          onChange={(e) => pick({ date: e.target.value, time: value.time })}
        />
        <input
          type="time"
          aria-label="Transit time"
          step="1"
          value={value.time}
          onChange={(e) => pick({ ...value, time: e.target.value })}
        />
      </div>
      <TimeSteps value={value} pick={pick} />
      {candidates.length > 1 && (
        <ButtonRow
          label="Repeated time"
          caption
          items={['First', 'Second']}
          value={ms >= candidates[1] ? 'Second' : 'First'}
          set={(v) => pick({ ...value, second: v === 'Second' })}
        />
      )}
      {!Number.isFinite(ms) && (
        <p role="alert">
          Choose an existing local time between 1900 and 2100. A daylight saving change can skip an hour.
        </p>
      )}
    </>
  );
}
export function QuickTransit({
  live,
  reference,
  label = 'Transit chart',
  initial = 1,
}: {
  live: Sky;
  reference?: number;
  label?: string;
  initial?: number;
}) {
  const [selected, select] = useState(initial);
  const [base, choose] = useState('Transit Lagna');
  const sky = chartFor(live, 'D1');
  const chart = readFrom(
    sky,
    reference === undefined || base === 'Transit Lagna' ? sky.ascendant : signOf(reference),
  );
  const body = chart.bodies[selected];
  const star = nakshatraLabel(live.longitudes[selected]);
  return (
    <>
      {reference !== undefined && (
        <ButtonRow
          label="Transit chart houses"
          items={['Transit Lagna', 'Birth reference']}
          value={base}
          set={choose}
          display={(x) => (x === 'Transit Lagna' ? x : 'Birth · ' + signs[signOf(reference)])}
        />
      )}
      <figure aria-label={label} className="quick-transit">
        <Kundli
          {...chart}
          selected={body}
          onSelect={(p) => select(chart.bodies.indexOf(p))}
          south={false}
          east={false}
          symbols={false}
        />
        <figcaption>
          <strong>
            {planets[selected]} {live.speed[selected] < 0 ? '℞' : ''} · {position(live.longitudes[selected])}{' '}
            · H{body.house}
          </strong>
          <small>{star}</small>
          <small>
            Lagna · {position(live.asc)} · {nakshatraLabel(live.asc)}
          </small>
        </figcaption>
      </figure>
    </>
  );
}
