import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TransitBase } from '../../app/chartReload';
import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { TimeSteps } from '../../components/TimeSteps';
import { localClock, type LocalClock } from '../../locations/step';
import { resolveWall, utcLabel } from '../../locations/time';
import { chartFor } from '../../astrology/varga';
import { position, nakshatraLabel, type ChartPositions } from '../../astrology/sky';
import { signOf, house } from '../../astrology/placements';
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
  function clearDraft() {
    edit(undefined);
    if (fixed === null) tick(Date.now());
  }
  return { value, candidates, ms, start, automatic, inspect, setInspect, pick, reset, zone, clearDraft };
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
  houses,
  label = 'Transit chart',
  initial = 1,
}: {
  live: ChartPositions;
  reference?: number;
  houses?: readonly [TransitBase, (base: TransitBase) => void];
  label?: string;
  initial?: number;
}) {
  const [requested, select] = useState(initial);
  const selected = requested < live.longitudes.length ? requested : 1;
  const base = houses?.[0] ?? 'Transit Lagna';
  const sky = chartFor(live, 'D1');
  const first =
    typeof base === 'number'
      ? base
      : base === 'Birth reference' && reference !== undefined
        ? signOf(reference)
        : sky.ascendant;
  const chart = readFrom(sky, first);
  const body = chart.bodies[selected];
  const star = nakshatraLabel(live.longitudes[selected]);
  return (
    <>
      {houses && reference !== undefined && (
        <ButtonRow
          label="Transit chart houses"
          items={['Transit Lagna', 'Birth reference'] as const}
          value={typeof base === 'string' ? base : undefined}
          set={houses[1]}
          display={(x) => (x === 'Transit Lagna' ? x : 'Birth · ' + signs[signOf(reference)])}
        />
      )}
      <figure aria-label={label} className="quick-transit">
        {houses && (
          <div className="transit-first">
            {reference === undefined && (
              <button
                type="button"
                className="transit-lagna"
                aria-pressed={base === 'Transit Lagna'}
                onClick={() => houses[1]('Transit Lagna')}
              >
                Transit Lagna
              </button>
            )}
            <div>
              <button
                type="button"
                className="icon"
                aria-label="Previous sign for house 1"
                onClick={() => houses[1]((first + 11) % 12)}
              >
                <ChevronLeft />
              </button>
              <strong aria-live="polite">H1 · {signs[first]}</strong>
              <button
                type="button"
                className="icon"
                aria-label="Next sign for house 1"
                onClick={() => houses[1]((first + 1) % 12)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
        <Kundli
          {...chart}
          selected={body}
          onReference={houses?.[1]}
          onSelect={(p) => select(chart.bodies.indexOf(p))}
          south={false}
          east={false}
          symbols={false}
        />
        <figcaption>
          <strong>
            {body.name} {body.retrograde ? '℞' : ''} · {position(live.longitudes[selected])} · H{body.house}
          </strong>
          <small>{star}</small>
          <small>
            Lagna · {position(live.asc)} · {nakshatraLabel(live.asc)}
            {first !== sky.ascendant && ' · H' + house(sky.ascendant, first)}
          </small>
          {houses && (
            <small>
              {typeof base === 'number'
                ? 'Use Transit Lagna to follow the rising sign.'
                : 'Tap a house to make it H1.'}
            </small>
          )}
        </figcaption>
      </figure>
    </>
  );
}
